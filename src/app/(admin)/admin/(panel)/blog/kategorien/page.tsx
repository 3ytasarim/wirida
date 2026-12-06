import { prisma } from "@/lib/db";
import { ActionForm, ConfirmButton, SubmitButton } from "@/components/admin/client";
import { Glass, PageHeader, inputCls } from "@/components/admin/ui";
import { deleteCategory, saveCategory } from "../../actions";

export const metadata = { title: "Blog-Kategorien" };

export default async function Categories() {
  const rows = await prisma.blogCategory.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { posts: true } } } });
  return (
    <>
      <PageHeader title="Blog-Kategorien" back={{ href: "/admin/blog", label: "Blog" }} />
      <div className="grid gap-3">
        {rows.map((c) => (
          <Glass key={c.id} className="p-4">
            <div className="flex flex-wrap items-start gap-3">
              <ActionForm action={saveCategory.bind(null, c.id)} className="grid flex-1 gap-3 sm:grid-cols-[1fr_1fr_6rem_auto]">
                <input name="name" defaultValue={c.name} className={inputCls} aria-label="Name" />
                <input name="slug" defaultValue={c.slug} className={inputCls} aria-label="Slug" />
                <input name="sortOrder" type="number" defaultValue={c.sortOrder} className={inputCls} aria-label="Reihenfolge" />
                <SubmitButton variant="ghost">Speichern</SubmitButton>
              </ActionForm>
              <form action={deleteCategory.bind(null, c.id)}>
                <ConfirmButton message={`Kategorie löschen? ${c._count.posts} Beiträge werden „Ohne Kategorie“.`}>✕</ConfirmButton>
              </form>
            </div>
          </Glass>
        ))}
        <Glass className="p-4">
          <ActionForm action={saveCategory.bind(null, null)} className="grid gap-3 sm:grid-cols-[1fr_6rem_auto]">
            <input name="name" placeholder="Neue Kategorie" className={inputCls} />
            <input name="sortOrder" type="number" defaultValue={rows.length + 1} className={inputCls} aria-label="Reihenfolge" />
            <SubmitButton>Hinzufügen</SubmitButton>
          </ActionForm>
        </Glass>
      </div>
    </>
  );
}
