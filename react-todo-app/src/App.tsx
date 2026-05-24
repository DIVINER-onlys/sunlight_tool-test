import { useState, useEffect, useCallback } from "react";
import "./App.css";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  createdAt: number;
}

type Filter = "all" | "active" | "completed";

function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem("todos");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });
  const [inputValue, setInputValue] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  // 持久化
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  // 添加
  const addTodo = useCallback(() => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    const newTodo: Todo = {
      id: Date.now(),
      text: trimmed,
      completed: false,
      createdAt: Date.now(),
    };
    setTodos((prev) => [...prev, newTodo]);
    setInputValue("");
  }, [inputValue]);

  // 删除
  const deleteTodo = useCallback((id: number) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // 切换完成
  const toggleTodo = useCallback((id: number) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }, []);

  // 开始编辑
  const startEdit = useCallback((todo: Todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  }, []);

  // 保存编辑
  const saveEdit = useCallback(
    (id: number) => {
      const trimmed = editText.trim();
      if (!trimmed) {
        deleteTodo(id);
        return;
      }
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, text: trimmed } : t))
      );
      setEditingId(null);
      setEditText("");
    },
    [editText, deleteTodo]
  );

  // 键盘事件
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, action: () => void) => {
      if (e.key === "Enter") action();
      if (e.key === "Escape") {
        setEditingId(null);
        setEditText("");
      }
    },
    []
  );

  // 筛选
  const filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  // 统计
  const totalCount = todos.length;
  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">📋 Todo List</h1>
        <p className="subtitle">管理你的任务，提高效率</p>

        {/* 输入区 */}
        <div className="input-area">
          <input
            className="todo-input"
            type="text"
            placeholder="输入新任务，按回车添加..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, addTodo)}
          />
          <button className="add-btn" onClick={addTodo}>
            ➕ 添加
          </button>
        </div>

        {/* 筛选栏 */}
        <div className="filter-bar">
          {(["all", "active", "completed"] as Filter[]).map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f === "all"
                ? "📋 全部"
                : f === "active"
                ? "🔄 进行中"
                : "✅ 已完成"}
            </button>
          ))}
        </div>

        {/* 统计信息 */}
        <div className="stats">
          <span>总计: <strong>{totalCount}</strong></span>
          <span>进行中: <strong>{activeCount}</strong></span>
          <span>已完成: <strong>{completedCount}</strong></span>
        </div>

        {/* 列表 */}
        <ul className="todo-list">
          {filteredTodos.length === 0 && (
            <li className="empty-state">
              {filter === "all"
                ? "🎉 还没有任务，添加一个吧！"
                : filter === "active"
                ? "🎉 所有任务都已完成！"
                : "📭 还没有已完成的任务"}
            </li>
          )}
          {filteredTodos.map((todo) => (
            <li
              key={todo.id}
              className={`todo-item ${todo.completed ? "completed" : ""}`}
            >
              <input
                type="checkbox"
                className="todo-checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id)}
              />
              {editingId === todo.id ? (
                <input
                  className="edit-input"
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, () => saveEdit(todo.id))}
                  onBlur={() => saveEdit(todo.id)}
                  autoFocus
                />
              ) : (
                <span
                  className="todo-text"
                  onDoubleClick={() => startEdit(todo)}
                >
                  {todo.text}
                </span>
              )}
              <div className="todo-actions">
                <button
                  className="action-btn edit-btn"
                  onClick={() => startEdit(todo)}
                  title="编辑"
                >
                  ✏️
                </button>
                <button
                  className="action-btn delete-btn"
                  onClick={() => deleteTodo(todo.id)}
                  title="删除"
                >
                  🗑️
                </button>
              </div>
            </li>
          ))}
        </ul>

        {/* 底部操作 */}
        {todos.length > 0 && (
          <div className="footer-actions">
            <span className="footer-info">
              {activeCount} 项待完成
            </span>
            {completedCount > 0 && (
              <button
                className="clear-btn"
                onClick={() =>
                  setTodos((prev) => prev.filter((t) => !t.completed))
                }
              >
                🧹 清除已完成
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
