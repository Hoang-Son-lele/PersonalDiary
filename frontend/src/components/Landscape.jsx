// Fixed seed keeps the print texture and tree silhouettes stable across renders.
export default function Landscape() {
  let seed = 88;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function trees(start, end, base, height, color, count) {
    return (
      <g fill={color}>
        {Array.from({ length: count }, (_, i) => {
          const t = i / count;
          const h = height * (0.23 + random() * 0.8);
          return (
            <use
              key={i}
              href="#pine"
              transform={`translate(${start + t * (end - start)} ${base(t)}) scale(${h / 100})`}
            />
          );
        })}
      </g>
    );
  }
  return (
    <svg
      className="landscape"
      viewBox="0 0 720 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#e1e9db" />
          <stop offset=".57" stopColor="#ffd6a2" />
          <stop offset="1" stopColor="#f29769" />
        </linearGradient>
        <linearGradient id="lake" x2=".2" y2="1">
          <stop stopColor="#ffe2b2" />
          <stop offset="1" stopColor="#6eaaa2" />
        </linearGradient>
        <filter id="grain">
          <feTurbulence
            baseFrequency=".51"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <path
          id="pine"
          d="M0 0L-2 -15L-22 -12L-12 -23L-19 -21L-9 -35L-17 -32L-7 -49L-13 -46L-5 -61L-9 -60L-3 -76L-6 -73L0 -100L6 -72L3 -74L10 -57L5 -59L14 -43L8 -45L17 -30L10 -33L20 -20L12 -22L23 -10L2 -15L2 0Z"
        />
      </defs>
      <path fill="url(#sky)" d="M0 0H720V900H0Z" />
      <circle cx="480" cy="442" r="78" fill="#fff7cf" />
      <g stroke="#32534b" strokeWidth="2.4" fill="none" strokeLinecap="round">
        {[
          [335, 390, 1],
          [370, 361, 0.68],
          [302, 359, 0.54],
          [403, 380, 0.45],
        ].map(([x, y, s]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M-15 -5Q-6 -6 0 2Q3 -7 14 -10"
          />
        ))}
      </g>
      <path
        fill="#eaa47d"
        d="M0 405L80 430L145 414L190 438L240 448L340 510L412 481L451 490L512 462L540 470L650 407L720 382V660H0Z"
      />
      <path
        fill="#b9987c"
        d="M0 450Q150 457 305 531L403 538L505 495L551 494L630 450L720 439V640H0Z"
      />
      <path
        fill="#76958a"
        d="M0 423L102 463L165 475L273 539L410 581L510 544L595 536L720 466V645H0Z"
      />
      <path
        fill="#487975"
        d="M0 485Q145 500 270 570L430 618L540 577L720 522V650H0Z"
      />
      {trees(0, 400, (t) => 503 + t * 119, 33, "#487975", 180)}
      {trees(450, 720, (t) => 616 - t * 85, 46, "#487975", 140)}
      <path fill="url(#lake)" d="M0 620H720V900H0Z" />
      {Array.from({ length: 135 }, (_, i) => (
        <rect
          key={i}
          x={i % 2 ? random() * 720 : 415 + random() * 98}
          y={621 + random() * 250}
          width={6 + random() * 78}
          height={random() * 3}
          fill="#fff4cc"
          opacity=".65"
        />
      ))}
      <path fill="#285954" d="M720 555L545 626L483 637L720 644Z" />
      {trees(530, 726, (t) => 637 - t * 52, 99, "#285954", 85)}
      <path fill="#26544a" d="M0 555L240 634L349 660L0 701Z" />
      {trees(0, 265, (t) => 586 + t * 70, 123, "#26544a", 75)}
      <g transform="translate(216 594)">
        <path fill="#a04c32" d="M0 28L33 0H92L118 32H54Z" />
        <path fill="#ffdb96" d="M0 30L29 4L55 31V59H0Z" />
        <path fill="#aa6849" d="M55 31H113V59H55Z" />
        <path
          fill="#353f34"
          d="M-6 31L29 -4L62 31H52L29 7L3 31ZM18 59V33H34V59M75 10V-9H85V10"
        />
        <path fill="#ffe395" d="M65 37H79V50H65ZM91 37H105V50H91Z" />
      </g>
      <path
        fill="#153f39"
        d="M0 625Q265 643 378 669Q207 675 0 729ZM720 702Q570 744 508 828L216 900H720Z"
      />
      {trees(720, 509, (t) => 748 + t * 94, 215, "#153f39", 43)}
      {trees(20, 212, (t) => 690 - t * 25, 268, "#153f39", 28)}
      <path fill="#102f2a" d="M0 724Q186 774 411 900H0Z" />
      {trees(0, 280, (t) => 762 + t * 124, 145, "#102f2a", 42)}
      <path
        filter="url(#grain)"
        opacity=".23"
        style={{ mixBlendMode: "multiply" }}
        d="M0 0H720V900H0Z"
      />
    </svg>
  );
}
