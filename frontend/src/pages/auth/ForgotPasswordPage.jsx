import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { axiosInstance } from "../../lib/axios";
import toast from "react-hot-toast";
import { Loader, Eye, EyeOff } from "lucide-react";

const ForgotPasswordPage = () => {
	const navigate = useNavigate();
	const [step, setStep] = useState(1); // 1: username, 2: new password
	const [username, setUsername] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	// Step 1 — verify username exists in DB
	const handleVerifyUsername = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		try {
			await axiosInstance.post("/auth/verify-username", { username });
			toast.success("Username verified!");
			setStep(2);
		} catch (err) {
			toast.error(err.response?.data?.message || "No account found with that username");
		} finally {
			setIsLoading(false);
		}
	};

	// Step 2 — reset password
	const handleResetPassword = async (e) => {
		e.preventDefault();
		if (newPassword !== confirmPassword) return toast.error("Passwords do not match");
		if (newPassword.length < 6) return toast.error("Password must be at least 6 characters");
		setIsLoading(true);
		try {
			await axiosInstance.post("/auth/forgot-password", { username, newPassword });
			toast.success("Password reset successfully!");
			navigate("/login");
		} catch (err) {
			toast.error(err.response?.data?.message || "Failed to reset password");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className='min-h-screen flex items-center justify-center bg-gray-100'>
			<div className='bg-white p-8 rounded-lg shadow-md w-full max-w-md'>
				<h2 className='text-2xl font-bold mb-2 text-center'>Forgot Password</h2>

				{step === 1 && (
					<>
						<p className='text-gray-500 text-sm text-center mb-6'>
							Enter your username to reset your password.
						</p>
						<form onSubmit={handleVerifyUsername} className='space-y-4'>
							<input
								type='text'
								placeholder='Username'
								value={username}
								onChange={(e) => setUsername(e.target.value)}
								className='input input-bordered w-full'
								required
							/>
							<button type='submit' className='btn btn-primary w-full' disabled={isLoading}>
								{isLoading ? <Loader className='size-5 animate-spin' /> : "Continue"}
							</button>
						</form>
					</>
				)}

				{step === 2 && (
					<>
						<p className='text-gray-500 text-sm text-center mb-6'>
							Set a new password for <span className='font-semibold text-gray-700'>@{username}</span>.
						</p>
						<form onSubmit={handleResetPassword} className='space-y-4'>
							<div className='relative'>
								<input
									type={showPassword ? "text" : "password"}
									placeholder='New Password'
									value={newPassword}
									onChange={(e) => setNewPassword(e.target.value)}
									className='input input-bordered w-full pr-10'
									required
								/>
								<button type='button' onClick={() => setShowPassword(!showPassword)}
									className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-500'>
									{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
								</button>
							</div>
							<input
								type='password'
								placeholder='Confirm New Password'
								value={confirmPassword}
								onChange={(e) => setConfirmPassword(e.target.value)}
								className='input input-bordered w-full'
								required
							/>
							<button type='submit' className='btn btn-primary w-full' disabled={isLoading}>
								{isLoading ? <Loader className='size-5 animate-spin' /> : "Reset Password"}
							</button>
							<button type='button' className='btn btn-ghost w-full text-sm' onClick={() => setStep(1)}>
								← Change username
							</button>
						</form>
					</>
				)}

				<div className='mt-4 text-center text-sm'>
					<Link to='/login' className='text-blue-600 hover:underline'>Back to Login</Link>
				</div>
			</div>
		</div>
	);
};

export default ForgotPasswordPage;
