import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Email dan password wajib diisi");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email,
        password,
      });

      console.log(response.data);

      const token = response.data.token;
      const user = response.data.user;

      if (!token) {
        alert("Token login tidak ditemukan.");
        return;
      }

      localStorage.setItem("token", token);

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      if (user?.role === "admin") {
        navigate("/dashboard");
      } else {
        alert("Akun ini bukan Admin.");
      }
    } catch (error: any) {
      console.error(error);

      if (error.response) {
        alert(error.response.data.message);
      } else {
        alert("Tidak dapat terhubung ke server.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center">

      <form
        onSubmit={handleLogin}
        className="bg-white shadow-lg rounded-lg w-96 p-8"
      >

        <h1 className="text-3xl font-bold text-center mb-2">
          ProjectPulse
        </h1>

        <p className="text-center text-gray-500 mb-8">
          Admin Login
        </p>

        <div className="mb-4">

          <label className="block mb-2 font-medium">
            Email
          </label>

          <input
            type="email"
            className="w-full border rounded-lg p-3 outline-none focus:border-blue-500"
            placeholder="admin@test.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

        </div>

        <div className="mb-6">

          <label className="block mb-2 font-medium">
            Password
          </label>

          <input
            type="password"
            className="w-full border rounded-lg p-3 outline-none focus:border-blue-500"
            placeholder="********"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 transition disabled:bg-gray-400"
        >
          {loading ? "Loading..." : "Login"}
        </button>

      </form>
    </div>
  );
}