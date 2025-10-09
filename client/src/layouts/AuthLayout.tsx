import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Task Manager Pro
          </h1>
          <p className="text-primary-100">
            Manage your tasks, projects, and more
          </p>
        </div>
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
