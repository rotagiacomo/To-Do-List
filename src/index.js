import { Hono } from "hono";
const app = new Hono();
// 1. READ: legge tutti i task
app.get("/api/todos", async (c) => {
    const { results } = await c.env.DB
    .prepare("SELECT * FROM todos")
    .all();
    return c.json(results);
});
// 2. CREATE: aggiunge un nuovo task
app.post("/api/todos", async (c) => {
    const body = await c.req.json();
    if (!body.task) {
        return c.json({ error: "Il titolo del task è obbligatorio" }, 400);
    }
    await c.env.DB
    .prepare("INSERT INTO todos (task, completed) VALUES (?, 0)")
    .bind(body.task)
    .run();
    return c.json({ message: "Task aggiunto" }, 201);
});
// 3. UPDATE: modifica un task esistente
app.put("/api/todos/:id", async (c) => {
    const id = c.req.param("id");
    const body = await c.req.json();
    await c.env.DB
    .prepare("UPDATE todos SET task = ?, completed = ?, updated_at = ? WHERE id = ?")
    .bind(body.task, body.completed, body.updated_at, id)
    .run();
    return c.json({ message: "Task aggiornato" });
});
// 4. DELETE: elimina un task
app.delete("/api/todos/:id", async (c) => {
    const id = c.req.param("id");
    await c.env.DB
    .prepare("DELETE FROM todos WHERE id = ?")
    .bind(id)
    .run();
    return c.json({ message: "Task eliminato" });
});
export default app;