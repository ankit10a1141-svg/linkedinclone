import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSignUp } from "@clerk/clerk-react";
import { axiosInstance } from "../../lib/axios.js";
import { toast } from "react-hot-toast";
import { Loader, Eye, EyeOff } from "lucide-react";

const SignUpForm = () => {
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);

	const { signUp, isLoaded } = useSignUp();
	const queryClient = useQueryClient();

	const { mutate: signUpBackend } = useMutation({
		mutationFn: async (data) => {
			const res = await axiosInstance.post("/auth/signup", data);
			return res.data;
		},
		onSuccess: () => {
			toast.success("Account created successfully");
			queryClient.invalidateQueries({ queryKey: ["authUser"] });
		},
		onError: (err) => {
			toast.error(err.response.data.message || "Something went wrong");
		},
	});

	const handleSignUp = async (e) => {
		e.preventDefault();
		if (!isLoaded) return;
		setIsLoading(true);
		try {
			// Create user in Clerk (so forgot password OTP works)
			await signUp.create({ emailAddress: email, password, firstName: name });
		} catch (err) {
			// If Clerk fails (e.g. user already exists in Clerk), still proceed with backend
			console.warn("Clerk signup warning:", err.errors?.[0]?.message);
		}
		// Always create user in your own backend
		signUpBackend({ name, username, email, password });
		setIsLoading(false);
	};

	return (
		<form onSubmit={handleSignUp} className='flex flex-col gap-4'>
			<input
				type='text'
				placeholder='Full name'
				value={name}
				onChange={(e) => setName(e.target.value)}
				className='input input-bordered w-full'
				required
			/>
			<input
				type='text'
				placeholder='Username'
				value={username}
				onChange={(e) => setUsername(e.target.value)}
				className='input input-bordered w-full'
				required
			/>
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
					placeholder='Password (6+ characters)'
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

			<button type='submit' disabled={isLoading} className='btn btn-primary w-full text-white'>
				{isLoading ? <Loader className='size-5 animate-spin' /> : "Agree & Join"}
			</button>
		</form>
	);
};
export default SignUpForm;
