import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { Image, Loader, X } from "lucide-react";

const PostCreation = ({ user }) => {
	const [content, setContent] = useState("");
	const [images, setImages] = useState([]); // [{ file, preview }]

	const queryClient = useQueryClient();

	const { mutate: createPostMutation, isPending } = useMutation({
		mutationFn: async (postData) => {
			const res = await axiosInstance.post("/posts/create", postData, {
				headers: { "Content-Type": "application/json" },
			});
			return res.data;
		},
		onSuccess: () => {
			resetForm();
			toast.success("Post created successfully");
			queryClient.invalidateQueries({ queryKey: ["posts"] });
		},
		onError: (err) => {
			toast.error(err.response.data.message || "Failed to create post");
		},
	});

	const readFileAsDataURL = (file) =>
		new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onloadend = () => resolve(reader.result);
			reader.onerror = reject;
			reader.readAsDataURL(file);
		});

	const handlePostCreation = async () => {
		if (!content.trim() && images.length === 0) {
			toast.error("Empty posts can't be sent.");
			return;
		}
		try {
			const postData = { content };
			if (images.length > 0) {
				postData.images = await Promise.all(images.map((img) => readFileAsDataURL(img.file)));
			}
			createPostMutation(postData);
		} catch (error) {
			console.error("Error in handlePostCreation:", error);
		}
	};

	const resetForm = () => {
		setContent("");
		setImages([]);
	};

	const handleImageChange = async (e) => {
		const files = Array.from(e.target.files);
		const newImages = await Promise.all(
			files.map(async (file) => ({ file, preview: await readFileAsDataURL(file) }))
		);
		setImages((prev) => [...prev, ...newImages]);
		e.target.value = "";
	};

	const removeImage = (index) => {
		setImages((prev) => prev.filter((_, i) => i !== index));
	};

	return (
		<div className='bg-secondary rounded-lg shadow mb-4 p-4'>
			<div className='flex space-x-3'>
				<img src={user.profilePicture || "/avatar.png"} alt={user.name} className='size-12 rounded-full' />
				<textarea
					placeholder="What's on your mind?"
					className='w-full p-3 rounded-lg bg-base-100 hover:bg-base-200 focus:bg-base-200 focus:outline-none resize-none transition-colors duration-200 min-h-[100px]'
					value={content}
					onChange={(e) => setContent(e.target.value)}
				/>
			</div>

			{images.length > 0 && (
				<div className='mt-4 grid grid-cols-2 gap-2'>
					{images.map((img, index) => (
						<div key={index} className='relative'>
							<img src={img.preview} alt={`preview-${index}`} className='w-full h-40 object-cover rounded-lg' />
							<button
								onClick={() => removeImage(index)}
								className='absolute top-1 right-1 bg-black bg-opacity-60 text-white rounded-full p-0.5 hover:bg-opacity-80'
							>
								<X size={14} />
							</button>
						</div>
					))}
				</div>
			)}

			<div className='flex justify-between items-center mt-4'>
				<label className='flex items-center text-info hover:text-info-dark transition-colors duration-200 cursor-pointer'>
					<Image size={20} className='mr-2' />
					<span>Photo</span>
					<input type='file' accept='image/*' multiple className='hidden' onChange={handleImageChange} />
				</label>

				<button
					className='bg-primary text-white rounded-lg px-4 py-2 hover:bg-primary-dark transition-colors duration-200'
					onClick={handlePostCreation}
					disabled={isPending}
				>
					{isPending ? <Loader className='size-5 animate-spin' /> : "Share"}
				</button>
			</div>
		</div>
	);
};
export default PostCreation;
