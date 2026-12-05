// Import Appwrite configuration.
import config from "../config/config.js";

// Import required Appwrite classes.
import { Client, Account, Databases, Storage, Query, ID } from "appwrite";

// Create a class to manage Appwrite operations.
export class DatabaseService {
  // Create one Appwrite client.
  // All Appwrite services will use this client.
  client = new Client();

  // Declare service variables.
  account;
  databases;
  bucket;

  // Constructor executes when an object is created.
  constructor() {
    // Validate important configuration values.
    // This prevents accidentally sending requests
    // with undefined or empty project configuration.
    const requiredValues = {
      appwriteUrl: config.appwriteUrl,
      appwriteProjectId: config.appwriteProjectId,
    };

    for (const [key, value] of Object.entries(requiredValues)) {
      if (!value || value === "undefined") {
        throw new Error(`Missing Appwrite configuration: ${key}`);
      }
    }

    // Connect the client to Appwrite.
    this.client
      .setEndpoint(config.appwriteUrl)
      .setProject(config.appwriteProjectId);

    // Initialize authentication service.
    this.account = new Account(this.client);

    // Initialize database service.
    this.databases = new Databases(this.client);

    // Initialize storage service.
    this.bucket = new Storage(this.client);
  }

  // ==================================================
  // AUTHENTICATION METHODS
  // ==================================================

  // Get currently logged-in user.
  async getCurrentUser() {
    try {
      // account.get() returns the current user details.
      return await this.account.get();
    } catch (error) {
      // A 401 generally means there is no valid session.
      // A 404 is not automatically an unauthenticated state.
      console.error("Get Current User Error:", error);

      if (error.code === 401) {
        return null;
      }

      // Re-throw unexpected errors so they can be investigated.
      throw error;
    }
  }

  // Create a new user account.
  async createAccount({ email, password, name }) {
    try {
      // ID.unique() generates a unique user ID.
      return await this.account.create(ID.unique(), email, password, name);
    } catch (error) {
      console.error("Create Account Error:", error);
      throw error;
    }
  }

  // Login an existing user using email and password.
  async login({ email, password }) {
    try {
      // Create an email-password session.
      return await this.account.createEmailPasswordSession(email, password);
    } catch (error) {
      console.error("Login Error:", error);
      throw error;
    }
  }

  // Logout the currently logged-in user.
  async logout() {
    try {
      // Delete the current session.
      return await this.account.deleteSession("current");
    } catch (error) {
      console.error("Logout Error:", error);
      throw error;
    }
  }

  // ==================================================
  // CREATE POST
  // ==================================================

  async createPost({ title, slug, content, featuredImage, status, userId }) {
    try {
      // Create a new document in the posts collection.
      return await this.databases.createDocument(
        config.appwriteDatabaseId,
        config.appwriteCollectionId,

        // Use the supplied slug as the document ID.
        // It must be unique and satisfy Appwrite ID rules.
        slug,

        // Document attributes.
        {
          title,
          content,
          featuredImage,
          status,
          userId,
        },
      );
    } catch (error) {
      console.error("Create Post Error:", error);
      throw error;
    }
  }

  // ==================================================
  // UPDATE POST
  // ==================================================

  async updatePost(slug, { title, content, featuredImage, status }) {
    try {
      // Update an existing document.
      return await this.databases.updateDocument(
        config.appwriteDatabaseId,
        config.appwriteCollectionId,
        slug,
        {
          title,
          content,
          featuredImage,
          status,
        },
      );
    } catch (error) {
      console.error("Update Post Error:", error);
      throw error;
    }
  }

  // ==================================================
  // DELETE POST
  // ==================================================

  async deletePost(slug) {
    try {
      // Delete a document using its document ID.
      return await this.databases.deleteDocument(
        config.appwriteDatabaseId,
        config.appwriteCollectionId,
        slug,
      );
    } catch (error) {
      console.error("Delete Post Error:", error);
      throw error;
    }
  }

  // ==================================================
  // GET SINGLE POST
  // ==================================================

  async getPost(slug) {
    try {
      // Fetch one document.
      return await this.databases.getDocument(
        config.appwriteDatabaseId,
        config.appwriteCollectionId,
        slug,
      );
    } catch (error) {
      console.error("Get Post Error:", error);
      throw error;
    }
  }

  // ==================================================
  // GET ALL POSTS
  // ==================================================

  async getPosts(queries = [Query.equal("status", "active")]) {
    try {
      // Fetch documents using the supplied queries.
      return await this.databases.listDocuments(
        config.appwriteDatabaseId,
        config.appwriteCollectionId,
        queries,
      );
    } catch (error) {
      console.error("Get Posts Error:", error);
      throw error;
    }
  }

  // ==================================================
  // FILE UPLOAD
  // ==================================================

  async uploadFile(file) {
    try {
      // Upload a file to the configured storage bucket.
      return await this.bucket.createFile(
        config.appwriteBucketId,
        ID.unique(),
        file,
      );
    } catch (error) {
      console.error("Upload File Error:", error);
      throw error;
    }
  }

  // ==================================================
  // DELETE FILE
  // ==================================================

  async deleteFile(fileId) {
    try {
      // Delete an uploaded file.
      return await this.bucket.deleteFile(config.appwriteBucketId, fileId);
    } catch (error) {
      console.error("Delete File Error:", error);
      throw error;
    }
  }

  // ==================================================
  // GET FILE PREVIEW
  // ==================================================

  // GET ORIGINAL FILE URL
  getFilePreview(fileId) {
    try {
      if (!fileId) {
        console.error("File ID is missing");
        return "";
      }

      // Get the original file instead of generating an image preview.
      return this.bucket.getFileView(config.appwriteBucketId, fileId);
    } catch (error) {
      console.error("Get File View Error:", error);
      return "";
    }
  }
}

// Create one reusable instance of DatabaseService.
const databaseService = new DatabaseService();

// Export the instance for use throughout React.
export default databaseService;
