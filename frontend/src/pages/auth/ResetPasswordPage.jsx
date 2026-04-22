import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { axiosInstance } from "../../lib/axios";
import toast from "react-hot-toast";
import { Loader } from "lucide-react";

const ResetPasswordPage = () => {
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const { token } = useParams();
	const navigate = useNavigate();

	const { mutate: resetPasswordMutation, isLoading } = useMutation({
		mutationFn: (data) => axiosInstance.post(`/auth/reset-password/${token}`, data),
		onSuccess: () => {
			toast.success("Password reset successful!");
			navigate("/login");
		},
		onError: (err) => {
			toast.error(err.response.data.message || "Failed to reset password");
		},
	});

	const handleSubmit = (e) => {
		e.preventDefault();
		if (password !== confirmPassword) {
			toast.error("Passwords do not match");
			return;
		}
		if (password.length < 6) {
			toast.error("Password must be at least 6 characters");
			return;
		}
		resetPasswordMutation({ password });
	};

	return (
		<div className='min-h-screen flex items-center justify-center bg-gray-100'>
			<div className='bg-white p-8 rounded-lg shadow-md w-full max-w-md'>
				<h2 className='text-2xl font-bold mb-6 text-center'>Reset Password</h2>
				<form onSubmit={handleSubmit} className='space-y-4'>
					<input
						type='password'
						placeholder='New Password'
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						className='input input-bordered w-full'
						required
					/>
					<input
						type='password'
						placeholder='Confirm Password'
						value={confirmPassword}
						onChange={(e) => setConfirmPassword(e.target.value)}
						className='input input-bordered w-full'
						required
					/>
					<button type='submit' className='btn btn-primary w-full'>
						{isLoading ? <Loader className='size-5 animate-spin' /> : "Reset Password"}
					</button>
				</form>
			</div>
		</div>
	);
};

export default ResetPasswordPage;
