
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import databaseServices from "../appwrite/configu";
import { Button, Container } from "../componenets";
import parse from "html-react-parser";
import { useSelector } from "react-redux";

export default function Post() {
  // Store the selected post
  const [post, setPost] = useState(null);

  // Get post ID from URL
  const { slug } = useParams();

  const navigate = useNavigate();

  // Get logged-in user from Redux
  const userData = useSelector((state) => state.auth.userData);

  // Check whether logged-in user is the author
  const isAuthor =
    post && userData
      ? post.userId === userData.$id
      : false;

  // Fetch post from Appwrite
  useEffect(() => {
    if (!slug) {
      navigate("/");
      return;
    }

    databaseServices
      .getPost(slug)
      .then((postData) => {
        if (postData) {
          setPost(postData);
        } else {
          navigate("/");
        }
      })
      .catch((error) => {
        console.error("Error fetching post:", error);
        navigate("/");
      });
  }, [slug, navigate]);

  // Delete post and its featured image
  const deletePost = async () => {
  try {
    console.log("Delete button clicked");
    console.log("Post ID:", post?.$id);

    if (!post?.$id) {
      console.error("Post ID is missing");
      return;
    }

    // Step 1: Delete post document from Appwrite
    const response = await databaseServices.deletePost(post.$id);

    console.log("Post deleted:", response);

    // Step 2: Delete featured image
    if (post.featuredImage) {
      await databaseServices.deleteFile(post.featuredImage);
      console.log("Image deleted successfully");
    }

    // Step 3: Navigate to home
    navigate("/");

  } catch (error) {
    console.error("Delete Post Error:", error);
    alert(error.message || "Unable to delete post");
  }
};

  // Show nothing until post is fetched
  if (!post) {
    return null;
  }

  return (
    <div className="py-8">
      <Container>
        {/* Featured image */}
        <div className="w-full flex justify-center mb-4 relative border rounded-xl p-2">
          <img
            src={databaseServices.getFilePreview(post.featuredImage)}
            alt={post.title}
            className="rounded-xl"
          />

          {/* Show buttons only to post author */}
          {isAuthor && (
            <div className="absolute right-6 top-6">
              <Link to={`/edit-post/${post.$id}`}>
                <Button
                  bgColor="bg-green-500 hover:bg-green-600"
                  className="mr-3 my-4 px-5 py-2 rounded-lg text-white font-semibold"
                >
                  Edit
                </Button>
              </Link>

              <Button
                bgColor="bg-red-500 hover:bg-red-600"
                className="my-4 px-5 py-2 rounded-lg text-white font-semibold"
                onClick={deletePost}
              >
                Delete
              </Button>
            </div>
          )}
        </div>

        {/* Post title */}
        <div className="w-full mb-6">
          <h1 className="text-2xl font-bold">
            {post.title}
          </h1>
        </div>

        {/* Post content */}
        <div className="browser-css">
          {parse(post.content)}
        </div>
      </Container>
    </div>
  );
}
