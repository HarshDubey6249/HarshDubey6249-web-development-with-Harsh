
const config = {
  // Appwrite API endpoint
  appwriteUrl: import.meta.env.VITE_APPWRITE_URL,

  // Appwrite Project ID
  appwriteProjectId: import.meta.env.VITE_APPWRITE_PROJECT_ID,

  // Appwrite Database ID
  appwriteDatabaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID,

  // Appwrite Collection ID
  appwriteCollectionId: import.meta.env.VITE_APPWRITE_COLLECTION_ID,

  // Appwrite Storage Bucket ID
  appwriteBucketId: import.meta.env.VITE_APPWRITE_BUCKET_ID,
};

export default config;

console.log("Appwrite URL:", config.appwriteUrl);
console.log("Project ID:", config.appwriteProjectId);
console.log("Database ID:", config.appwriteDatabaseId);