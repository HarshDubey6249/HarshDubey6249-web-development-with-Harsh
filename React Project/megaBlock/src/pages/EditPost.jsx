
import databaseServices from "../appwrite/configu";
import { useState, useEffect } from "react";
import { Container, PostForm } from "../componenets/index";
import { useNavigate, useParams } from "react-router-dom";

function EditPost() {
  // Initially, no post is available
  const [post, setPost] = useState(null);

  // Track loading state
  const [loading, setLoading] = useState(true);

  const { slug } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (!slug) {
      navigate("/");
      return;
    }

    // Fetch post from Appwrite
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
      })
      .finally(() => {
        setLoading(false);
      });

  }, [slug, navigate]);

  // Show loading message while fetching
  if (loading) {
    return <div className="py-8 text-center">Loading post...</div>;
  }

  // Don't render form if post is unavailable
  if (!post || !post.$id) {
    return null;
  }

  return (
    <div className="py-8">
      <Container>
        <PostForm post={post} />
      </Container>
    </div>
  );
}

export default EditPost;
