const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");

function formatDate(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return dateValue;

  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

async function fetchTodos() {
  try {
    const response = await fetch("/api/todos");
    if (!response.ok) {
      console.error("failed to fetch todos");
    }
    const todos = await response.json();
    todoList.innerHTML = "";
    todos.forEach((todo) => {
      const li = document.createElement("li");
      li.className = "todo-item";
      li.dataset.id = todo.id;
      li.innerHTML = `
            <input type="text" value="${todo.task}" disabled>
            <span>${formatDate(todo.created_at)}</span>
            <span>${formatDate(todo.updated_at)}</span>
            <input type="checkbox" ${todo.completed ? "checked" : ""} disabled>
            <button onclick="editTodo(${todo.id})">Edit</button>
            <button onclick="deleteTodo(${todo.id})">Delete</button>
            `;
      todoList.appendChild(li);
    });
  } catch (error) {
    console.error("error fetching todo response", error);
  }
}

// Add new todo
async function addTodo(task) {
  try {
    await fetch("/api/todos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ task }),
    });
    fetchTodos();
  } catch (error) {
    console.error("error edding todo", error);
  }
}

// Edit an todo
async function editTodo(id) {
  const li = document.querySelector(`[data-id='${id}']`);
  const input = li.querySelector('input');
  const checkbox = li.querySelector('input[type="checkbox"]');
  const updatedAtSpan = li.querySelector('span:nth-child(3)');
  if(updatedAtSpan.isdisabled) {
    updatedAtSpan.disabled = false;
  }
  checkbox.disabled = false;
  input.disabled = false;
  input.focus();
  li.querySelector('button').textContent = 'Save';
  li.querySelector('button').onclick = async function() {
      const updatedTask = input.value;
      const completed = checkbox.checked ? 1 : 0;
      const updatedAt = new Date();
      await fetch(`/api/todos/${id}`, {
          method: 'PUT',
          headers: {
              'Content-Type': 'application/json',
          },
          body: JSON.stringify({ task: updatedTask, completed: completed, updated_at: updatedAt}),
      });
      fetchTodos();
  };
}

// Delete a todo
async function deleteTodo(id) {
  await fetch(`/api/todos/${id}`, {
    method: "DELETE",
  });
  fetchTodos();
}

// Handle form submission
todoForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const task = todoInput.value;
  addTodo(task);
  todoInput.value = "";
});
fetchTodos();