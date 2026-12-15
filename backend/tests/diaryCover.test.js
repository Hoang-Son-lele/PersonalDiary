const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");

const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const sharp = require("sharp");

require("dotenv").config();

const User = require("../models/userModel");
const Diary = require("../models/diaryModel");


test("Diary cover follows visibility, edits and removal", async (t) => {
    const app = express();

    app.use(express.json());
    app.use("/api", require("../routes"));
    app.use(require("../middlewares/errorMiddleware"));

    const server = app.listen(0, "127.0.0.1");
    const dbName = "diary_cover_test_" + randomUUID().replaceAll("-", "");

    t.after(async () => {
        server.close();

        try {
            if (mongoose.connection.name === dbName) {
                await Diary.deleteMany({});
                await User.deleteMany({});
            }
        } finally {
            await mongoose.disconnect();
        }
    });

    await mongoose.connect(process.env.MONGO_URI, { dbName });
    assert.equal(mongoose.connection.name, dbName);

    const owner = await User.create({
        username: "test",
        fullName: "Test",
        email: "test@example.com",
        password: randomUUID()
    });

    process.env.JWT_SECRET = randomUUID();
    const token = jwt.sign({ id: owner.id }, process.env.JWT_SECRET, { expiresIn: "1m" });
    const base = "http://127.0.0.1:" + server.address().port + "/api/diaries";

    const fields = {
        title: "Test",
        content: "Story",
        mood: "happy",
        diaryDate: "2026-12-15"
    };

    function request(path, method, body) {
        const headers = { Authorization: "Bearer " + token };

        if (body && !(body instanceof FormData)) {
            headers["Content-Type"] = "application/json";
            body = JSON.stringify(body);
        }

        return fetch(base + path, { method, headers, body });
    }

    function upload(buffer) {
        const form = new FormData();

        for (const [key, value] of Object.entries(fields)) {
            form.append(key, value);
        }

        form.append("isPublic", "false");
        form.append("cover", new Blob([buffer], { type: "image/png" }), "test.png");

        return form;
    }

    const png = await sharp({
        create: { width: 32, height: 32, channels: 3, background: "green" }
    }).png().toBuffer();

    assert.equal((await request("", "POST", upload("invalid"))).status, 400);

    const response = await request("", "POST", upload(png));
    assert.equal(response.status, 201);

    const { data } = await response.json();
    const path = "/" + data._id;
    const image = path + "/cover";

    assert.equal(data.hasCover, true);
    assert.equal(data.cover, undefined);
    assert.equal((await fetch(base + image)).status, 404);
    assert.equal((await request(image, "GET")).status, 200);

    const edited = await request(path, "PUT", { ...fields, title: "Edited", content: "Updated" });
    assert.equal((await edited.json()).data.title, "Edited");

    await request(path + "/visibility", "PATCH", { isPublic: true });

    for (const suffix of ["", "?size=small"]) {
        const result = await fetch(base + image + suffix);
        const metadata = await sharp(Buffer.from(await result.arrayBuffer())).metadata();

        assert.equal(metadata.format, "webp");
    }

    await request(path + "/visibility", "PATCH", { isPublic: false });
    assert.equal((await fetch(base + image)).status, 404);

    await request(path, "PUT", { ...fields, removeCover: true });
    const saved = await Diary.findById(data._id).select("+cover +thumbnail");

    assert.equal(saved.hasCover, false);
    assert.equal(saved.cover, undefined);
    assert.equal(saved.thumbnail, undefined);
});
