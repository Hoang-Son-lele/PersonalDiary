import { Link } from "react-router-dom";
import { BookOpenText } from "lucide-react";
export function Brand() {
  return (
    <Link to="/" className="brand">
      <BookOpenText />
      Nếp
    </Link>
  );
}
