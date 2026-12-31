import { useEffect, useState } from "react";
import { useLanguage } from "../child/lang.jsx";

async function api(path, method = "GET", body) {
  const res = await fetch(`/api/teacher/${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sessionStorage.getItem("token")}`,
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "offline");
  return data;
}

export default function MyClasses() {
  const [data, setData] = useState({ classes: [], unassigned: [] });
  const [message, setMessage] = useState("");
  const { t } = useLanguage();

  const load = () => api("my-classes").then(setData).catch((e) => setMessage(e.message));
  useEffect(() => { load(); }, []);

  async function run(path, method, body) {
    try {
      await api(path, method, body);
      setMessage("saved");
      await load();
      return true;
    } catch (e) {
      setMessage(e.message);
      return false;
    }
  }

  async function submit(e, classId) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    if (f.pictures) f.pictures = f.pictures.split(",").map((p) => p.trim().toLowerCase());
    if (await run(`classes/${classId}/students`, "POST", f)) form.reset();
  }

  return (
    <>
      <p role="alert">{t[message] ?? message}</p>
      {data.classes.map((c) => (
        <section className="card" key={c.id}>
          <h2>{c.name}</h2>
          <ul>
            {c.students.map((s) => (
              <li key={s.id}>
                {s.name}{" "}
                <button onClick={() => window.confirm(t.confirmDelete(t.fromClass(s.name))) && run(`classes/${c.id}/students/${s.id}`, "DELETE")}>
                  {t.remove}
                </button>
              </li>
            ))}
          </ul>
          <form onSubmit={(e) => submit(e, c.id)}>
            <input name="name" placeholder={t.name} required />
            <input name="pictures" placeholder="cat,sun,ball" required />
            <button>{t.newChild}</button>
          </form>
          {data.unassigned.length > 0 && (
            <form onSubmit={(e) => submit(e, c.id)}>
              <select name="childId">
                {data.unassigned.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
              </select>
              <button>{t.addChild}</button>
            </form>
          )}
        </section>
      ))}
    </>
  );
}