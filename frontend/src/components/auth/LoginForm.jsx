import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { axiosInstance } from "../../lib/axios";
import toast from "react-hot-toast";
import { Loader, Eye, EyeOff } from "lucide-react";

const LoginForm = () => {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const queryClient = useQueryClient();

	const { mutate: loginMutation, isLoading } = useMutation({
		mutationFn: (userData) => axiosInstance.post("/auth/login", userData),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["authUser"] });
		},
		onError: (err) => {
			toast.error(err.response.data.message || "Something went wrong");
		},
	});

	const handleSubmit = (e) => {
		e.preventDefault();
		loginMutation({ email, password });
	};

	return (
		<form onSubmit={handleSubmit} className='space-y-4 w-full max-w-md'>
			<input
				type='email'
				placeholder='Email'
				value={email}
				onChange={(e) => setEmail(e.target.value)}
				className='input input-bordered w-full'
				required
			/>
			<div className='relative'>
				<input
					type={showPassword ? 'text' : 'password'}
					placeholder='Password'
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					className='input input-bordered w-full pr-10'
					required
				/>
				<button type='button' onClick={() => setShowPassword(!showPassword)}
					className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-500'>
					{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
				</button>
			</div>
			<button type='submit' className='btn btn-primary w-full'>
				{isLoading ? <Loader className='size-5 animate-spin' /> : "Login"}
			</button>
			<div className='text-right text-sm'>
				<Link to='/forgot-password' className='text-blue-600 hover:underline'>Forgot password?</Link>
			</div>
			<div className='divider text-gray-400 text-xs'>OR</div>
			<a
				href='http://localhost:5000/api/v1/auth/google'
				target='_self'
				className='btn btn-outline w-full flex items-center gap-2 justify-center'
			>
				<img src='https://www.svgrepo.com/show/475656/google-color.svg' alt='Google' className='w-5 h-5' />
				Continue with Google
			</a>
		</form>
	);
};
export default LoginForm;
