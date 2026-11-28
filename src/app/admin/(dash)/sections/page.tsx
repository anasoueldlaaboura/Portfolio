import { redirect } from "next/navigation";

// Les interrupteurs de sections sont maintenant directement dans le menu principal.
export default function SectionsPage() {
  redirect("/admin");
}
