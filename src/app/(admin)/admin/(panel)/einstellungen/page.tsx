import { prisma } from "@/lib/db";
import { ActionForm, ImageField, SubmitButton } from "@/components/admin/client";
import { Field, Glass, PageHeader, inputCls } from "@/components/admin/ui";
import { SETTING_FIELDS, SETTING_KEYS, type SettingKey } from "@/lib/settings";
import { changePassword, saveSettings, uploadImage, uploadVideo } from "../actions";

export const metadata = { title: "Einstellungen" };

const GROUPS = [
  { id: "kontakt", title: "Kontakt & WhatsApp" },
  { id: "start", title: "Startseite & Medien" },
  { id: "social", title: "Social Media & Bewertungen" },
  { id: "tracking", title: "Tracking & Verifizierung" },
  { id: "recht", title: "Rechtliches" },
];

export default async function SettingsPage() {
  const rows = await prisma.siteSetting.findMany();
  const val = (k: SettingKey) => rows.find((r) => r.key === k)?.value ?? "";
  return (
    <>
      <PageHeader title="Einstellungen" text="Leere Felder verwenden die Standardwerte." />
      <ActionForm action={saveSettings} className="grid gap-6">
        {GROUPS.map((g) => (
          <Glass key={g.id} id={g.id} className="scroll-mt-6 p-6">
            <h2 className="mb-5 font-semibold">{g.title}</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {SETTING_KEYS.filter((k) => SETTING_FIELDS[k].group === g.id).map((k) => {
                const f = SETTING_FIELDS[k] as { label: string; def: string; hint?: string; image?: boolean; video?: boolean; long?: boolean; wide?: boolean };
                if (f.video)
                  return (
                    <div key={k}>
                      <ImageField kind="video" name={k} defaultValue={val(k)} upload={uploadVideo} label={f.label} nameHint={k} hint={f.hint} />
                    </div>
                  );
                if (f.image)
                  return (
                    <div key={k}>
                      <ImageField name={k} defaultValue={val(k)} upload={uploadImage} label={f.label} nameHint={k} hint={f.hint} />
                    </div>
                  );
                return (
                  <Field key={k} label={f.label} hint={f.hint} className={f.long || f.wide ? "sm:col-span-2" : ""}>
                    {f.long ? (
                      <textarea name={k} defaultValue={val(k)} rows={14} className={`${inputCls} font-mono`} placeholder="## Angaben gemäß § 5 DDG …" />
                    ) : (
                      <input name={k} defaultValue={val(k)} placeholder={f.def} className={inputCls} />
                    )}
                  </Field>
                );
              })}
            </div>
          </Glass>
        ))}
        <div className="sticky bottom-4 z-10 flex justify-end">
          <SubmitButton className="shadow-2xl">Alle Einstellungen speichern</SubmitButton>
        </div>
      </ActionForm>

      <Glass className="mt-10 p-6">
        <h2 className="mb-5 font-semibold">Passwort ändern</h2>
        <ActionForm action={changePassword} className="grid gap-4 sm:grid-cols-3">
          <input type="password" name="current" autoComplete="current-password" placeholder="Aktuelles Passwort" className={inputCls} aria-label="Aktuelles Passwort" />
          <input type="password" name="next" autoComplete="new-password" placeholder="Neues Passwort (min. 10)" className={inputCls} aria-label="Neues Passwort" />
          <input type="password" name="repeat" autoComplete="new-password" placeholder="Wiederholen" className={inputCls} aria-label="Neues Passwort wiederholen" />
          <div className="sm:col-span-3">
            <SubmitButton variant="ghost">Passwort ändern</SubmitButton>
          </div>
        </ActionForm>
      </Glass>
    </>
  );
}
