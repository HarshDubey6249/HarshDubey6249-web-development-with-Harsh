import React, { useCallback } from "react";
import { useForm } from "react-hook-form";
import { Button, Input, Select, RTE } from "../index";
import appwriteService from "../../appwrite/configu";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

function PostForm({ post }) {
  // Initialize React Hook Form
  const { register, handleSubmit, watch, setValue, control, getValues } =
    useForm({
      defaultValues: {
        title: post?.title || "",
        slug: post?.slug || "",
        content: post?.content || "",
        status: post?.status || "active",
      },
    });

  // React Router navigation
  const navigate = useNavigate();

  // Get logged-in user from Redux store
  const userData = useSelector((state) => state.auth.userData);

  // Handle form submission
  const submit = async (data) => {
    let file = null;

    try {
      let dbPost = null;

      // Upload featured image if selected
      if (data.image?.[0]) {
        file = await appwriteService.uploadFile(data.image[0]);
      }

      // Check whether we are updating an existing post
      if (post) {
        // Update existing post
        dbPost = await appwriteService.updatePost(post.$id, {
          ...data,
          featuredImage: file ? file.$id : post.featuredImage,
        });

        // Delete old image after successful update
        if (file && dbPost && post.featuredImage) {
          await appwriteService.deleteFile(post.featuredImage);
        }

        console.log("Post updated successfully:", dbPost);
      } else {
        // Validate featured image
        if (!file) {
          throw new Error("Please select a featured image.");
        }

        // Validate logged-in user
        if (!userData) {
          throw new Error("Please login before creating a post.");
        }

        // Create a new post in Appwrite
        dbPost = await appwriteService.createPost({
          ...data,
          featuredImage: file.$id,
          userId: userData.$id,
        });

        console.log("Post created successfully:", dbPost);
      }

      // Navigate to post page after successful operation
      if (dbPost) {
        navigate(`/post/${dbPost.$id}`);
      }
    } catch (error) {
      console.error("Post submission error:", error);

      // Remove newly uploaded image if post operation failed
      if (file && !post) {
        await appwriteService.deleteFile(file.$id).catch((deleteError) => {
          console.error("Image cleanup failed:", deleteError);
        });
      }
    }
  };

  // Convert title into URL-friendly slug
  const slugTransform = useCallback((value) => {
    if (value && typeof value === "string") {
      return value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    }

    return "";
  }, []);

  // Automatically generate slug whenever title changes
  React.useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === "title") {
        setValue("slug", slugTransform(value.title), { shouldValidate: true });
      }
    });

    // Cleanup subscription when component unmounts
    return () => subscription.unsubscribe();
  }, [watch, slugTransform, setValue]);

  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-wrap">
      {/* LEFT SECTION: Post details */}
      <div className="w-2/3 px-2">
        {/* Post title */}
        <Input
          label="Title :"
          placeholder="Title"
          className="mb-4"
          {...register("title", { required: true })}
        />

        {/* Post slug */}
        <Input
          label="Slug :"
          placeholder="Slug"
          className="mb-4"
          {...register("slug", { required: true })}
          onInput={(e) => {
            setValue("slug", slugTransform(e.currentTarget.value), {
              shouldValidate: true,
            });
          }}
        />

        {/* Rich Text Editor */}
        <RTE
          label="Content :"
          name="content"
          control={control}
          defaultValue={getValues("content")}
        />
      </div>

      {/* RIGHT SECTION: Image and status */}
      <div className="w-1/3 px-2">
        {/* Featured image upload */}
        <Input
          label="Featured Image :"
          type="file"
          className="mb-4"
          accept="image/png, image/jpg, image/jpeg, image/gif"
          {...register("image", { required: !post })}
        />

        {/* Display existing featured image while editing */}
        {post && (
          <div className="w-full mb-4">
            <img
              src={appwriteService.getFilePreview(post.featuredImage)}
              alt={post.title}
              className="rounded-lg"
            />
          </div>
        )}

        {/* Post status */}
        <Select
          options={["active", "inactive"]}
          label="Status"
          className="mb-4"
          {...register("status", { required: true })}
        />

        {/* Submit button */}
        <Button
          type="submit"
          bgColor={post ? "bg-green-500" : "bg-blue-600"}
          className="w-full hover:bg-red-600 transition-colors duration-300"
        >
          {post ? "Update" : "Submit"}
        </Button>
      </div>
    </form>
  );
}

export default PostForm;
