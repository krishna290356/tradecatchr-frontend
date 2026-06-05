export default function ForgotPasswordPage({
  error,
  resetData,
  setResetData,
  otpSent,
  sendOtp,
  resetPassword,
  onBack,
}) {
  return (
    <main className="min-h-screen bg-[#050816] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
        <h1 className="text-3xl font-black mb-6">Reset Password</h1>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-300 p-3 rounded-xl mb-4">
            {error}
          </div>
        )}

        <input
          placeholder="Email"
          value={resetData.email}
          onChange={(e) => setResetData({ ...resetData, email: e.target.value })}
          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 mb-3 outline-none"
        />

        {otpSent && (
          <>
            <input
              placeholder="OTP"
              value={resetData.otp}
              onChange={(e) => setResetData({ ...resetData, otp: e.target.value })}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 mb-3 outline-none"
            />

            <input
              placeholder="New Password"
              type="password"
              value={resetData.newPassword}
              onChange={(e) =>
                setResetData({ ...resetData, newPassword: e.target.value })
              }
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 mb-5 outline-none"
            />
          </>
        )}

        {!otpSent ? (
          <button
            onClick={sendOtp}
            className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-xl font-bold"
          >
            Send OTP
          </button>
        ) : (
          <button
            onClick={resetPassword}
            className="w-full bg-green-600 hover:bg-green-700 py-3 rounded-xl font-bold"
          >
            Reset Password
          </button>
        )}

        <button onClick={onBack} className="w-full mt-4 text-gray-400 hover:text-white">
          Back to Login
        </button>
      </div>
    </main>
  );
}
