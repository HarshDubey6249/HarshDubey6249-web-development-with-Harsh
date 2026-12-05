
import databaseService from "../appwrite/configu";
import { useState, useEffect } from "react";
import { Container, PostCard } from "../componenets/index";

function Allpost() {

  // Store all fetched posts
  const [posts, setPosts] = useState([]);

  // Fetch posts when component mounts
  useEffect(() => {

    databaseService.getPosts([])
      .then((response) => {
        if (response) {
          setPosts(response.documents);
        }
      })
      .catch((error) => {
        console.error("Error fetching posts:", error);
      });

  }, []);

  return (
    <div className="w-full py-8">
      <Container>
        <div className="flex flex-wrap">

          {posts.map((post) => (
            <div key={post.$id} className="p-2 w-1/4">

              <PostCard
                $id={post.$id}
                title={post.title}
                featuredImage={post.featuredImage}
              />

            </div>
          ))}

        </div>
      </Container>
    </div>
  );
}

export default Allpost;
