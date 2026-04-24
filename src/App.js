import { useEffect, useState } from "react";
import io from "socket.io-client";

const App = () => {
  const [socket, setSocket] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [taskName, setTaskName] = useState("");

  useEffect(() => {
    const newSocket = io("ws://localhost:8000", {
      transports: ["websocket"],
    });

    setSocket(newSocket);

    newSocket.on("updateData", (data) => {
      setTasks(data);
    });

    newSocket.on("addTask", (task) => {
      addTask(task, false);
    });

    newSocket.on("removeTask", (id) => {
      removeTask(id, false);
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const addTask = (task, emit = true) => {
    setTasks((prev) => [...prev, task]);

    if (emit && socket) {
      socket.emit("addTask", task);
    }
  };

  const removeTask = (id, emit = true) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));

    if (emit && socket) {
      socket.emit("removeTask", id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!taskName.trim()) return;

    const newTask = {
      id: Date.now(),
      name: taskName,
    };

    addTask(newTask, true);
    setTaskName("");
  };

  return (
    <div className="App">

      <header>
        <h1>ToDoList.app</h1>
      </header>

      <section className="tasks-section">
        <h2>Tasks</h2>

        <ul className="tasks-section__list">
          {tasks.map((task) => (
            <li className="task" key={task.id}>
              {task.name}
              <button
                className="btn btn--red"
                onClick={() => removeTask(task.id, true)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={handleSubmit}>
          <input
            className="text-input"
            autoComplete="off"
            type="text"
            placeholder="Type your description"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
          />
          <button className="btn" type="submit">Add</button>
        </form>

      </section>
    </div>
  );
};

export default App;