export default function Forbidden() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-paper-100">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-error-DEFAULT mb-4">Access Denied</h1>
        <p className="text-neutral-600">You do not have permission to access the admin panel.</p>
      </div>
    </div>
  );
}
