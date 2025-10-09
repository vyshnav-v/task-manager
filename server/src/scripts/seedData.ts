import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User";
import Category from "../models/Category";
import Task from "../models/Task";
import Post from "../models/Post";
import Product from "../models/Product";
import Event from "../models/Event";
import ShortUrl from "../models/ShortUrl";
import Notification from "../models/Notification";
import Message from "../models/Message";
import Cart from "../models/Cart";

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || "";

const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.error("❌ Error connecting to MongoDB:", error);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    console.log("🌱 Starting database seeding...\n");

    // Clear existing data
    console.log("🗑️  Clearing existing data...");
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Task.deleteMany({}),
      Post.deleteMany({}),
      Product.deleteMany({}),
      Event.deleteMany({}),
      ShortUrl.deleteMany({}),
      Notification.deleteMany({}),
      Message.deleteMany({}),
      Cart.deleteMany({}),
    ]);
    console.log("✅ Existing data cleared\n");

    // Create Users
    console.log("👤 Creating users...");
    const adminUser = await User.create({
      username: "admin",
      email: "admin@taskmanager.com",
      password: "admin123",
      role: "admin",
    });

    const regularUser = await User.create({
      username: "john_doe",
      email: "john@example.com",
      password: "password123",
      role: "user",
    });

    const user2 = await User.create({
      username: "jane_smith",
      email: "jane@example.com",
      password: "password123",
      role: "user",
    });

    console.log(`✅ Created ${3} users\n`);

    // Create Categories
    console.log("🏷️  Creating categories...");
    const categories = await Category.create([
      {
        name: "Work",
        description: "Work-related tasks",
        color: "#3B82F6",
        user: regularUser._id,
      },
      {
        name: "Personal",
        description: "Personal tasks and errands",
        color: "#10B981",
        user: regularUser._id,
      },
      {
        name: "Urgent",
        description: "High priority items",
        color: "#EF4444",
        user: regularUser._id,
      },
      {
        name: "Shopping",
        description: "Shopping list items",
        color: "#F59E0B",
        user: regularUser._id,
      },
      {
        name: "Health",
        description: "Health and fitness",
        color: "#8B5CF6",
        user: regularUser._id,
      },
    ]);
    console.log(`✅ Created ${categories.length} categories\n`);

    // Create Tasks
    console.log("✅ Creating tasks...");
    const tasks = await Task.create([
      {
        title: "Complete project proposal",
        description: "Finish the Q4 project proposal and send to manager",
        status: "in-progress",
        priority: "high",
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: regularUser._id,
      },
      {
        title: "Review code pull requests",
        description: "Review and merge pending PRs",
        status: "pending",
        priority: "medium",
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: regularUser._id,
      },
      {
        title: "Buy groceries",
        description: "Milk, eggs, bread, vegetables",
        status: "pending",
        priority: "medium",
        category: categories[3]._id,
        user: regularUser._id,
      },
      {
        title: "Gym workout",
        description: "Leg day - squats and lunges",
        status: "completed",
        priority: "low",
        category: categories[4]._id,
        user: regularUser._id,
      },
      {
        title: "Call dentist",
        description: "Schedule checkup appointment",
        status: "pending",
        priority: "high",
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        category: categories[1]._id,
        user: regularUser._id,
      },
      {
        title: "Update resume",
        description: "Add recent projects and skills",
        status: "in-progress",
        priority: "low",
        category: categories[0]._id,
        user: regularUser._id,
      },
      {
        title: "Pay electricity bill",
        description: "Due by end of month",
        status: "pending",
        priority: "high",
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        category: categories[2]._id,
        user: regularUser._id,
      },
      {
        title: "Learn TypeScript",
        description: "Complete advanced TypeScript tutorial",
        status: "in-progress",
        priority: "medium",
        category: categories[1]._id,
        user: regularUser._id,
      },
    ]);
    console.log(`✅ Created ${tasks.length} tasks\n`);

    // Create Blog Posts
    console.log("📝 Creating blog posts...");
    const posts = await Post.create([
      {
        title: "Getting Started with React and TypeScript",
        content:
          "React and TypeScript are a powerful combination for building modern web applications. In this post, we'll explore the basics of setting up a React project with TypeScript and best practices for type-safe component development...",
        author: regularUser._id,
      },
      {
        title: "10 Tips for Better Code Organization",
        content:
          "Clean code organization is crucial for maintainable applications. Here are my top 10 tips: 1. Use consistent naming conventions, 2. Keep components small and focused, 3. Separate concerns properly...",
        author: adminUser._id,
      },
      {
        title: "Understanding Zustand State Management",
        content:
          "Zustand is a small, fast, and scalable state management solution. Unlike Redux, it has a minimal API and doesn't require a lot of boilerplate code. Let's dive into how to use it effectively...",
        author: regularUser._id,
      },
      {
        title: "Building Real-time Applications with Socket.io",
        content:
          "Real-time features are becoming increasingly important in modern web apps. Socket.io makes it easy to add real-time bidirectional communication. In this tutorial, we'll build a simple chat application...",
        author: adminUser._id,
      },
      {
        title: "MongoDB Best Practices for Node.js",
        content:
          "MongoDB is a powerful NoSQL database that works great with Node.js. Here are some best practices: proper indexing, schema design, connection pooling, error handling, and more...",
        author: regularUser._id,
      },
      {
        title: "Tailwind CSS v4: What's New",
        content:
          "Tailwind CSS v4 brings exciting new features and improvements. The most significant change is the move to CSS-first configuration using the @theme directive. Let's explore what this means for developers...",
        author: user2._id,
      },
    ]);
    console.log(`✅ Created ${posts.length} blog posts\n`);

    // Create Products
    console.log("🛍️  Creating products...");
    const products = await Product.create([
      {
        name: "Wireless Bluetooth Headphones",
        description:
          "Premium noise-cancelling headphones with 30-hour battery life",
        price: 89.99,
        category: "Electronics",
        stock: 50,
        imageUrl: "https://via.placeholder.com/400x400?text=Headphones",
      },
      {
        name: "Laptop Stand Aluminum",
        description: "Ergonomic laptop stand for better posture",
        price: 49.99,
        category: "Accessories",
        stock: 100,
        imageUrl: "https://via.placeholder.com/400x400?text=Laptop+Stand",
      },
      {
        name: "Mechanical Keyboard RGB",
        description: "Gaming keyboard with RGB backlight and blue switches",
        price: 129.99,
        category: "Electronics",
        stock: 30,
        imageUrl: "https://via.placeholder.com/400x400?text=Keyboard",
      },
      {
        name: "Wireless Mouse",
        description: "Ergonomic wireless mouse with precision tracking",
        price: 34.99,
        category: "Accessories",
        stock: 75,
        imageUrl: "https://via.placeholder.com/400x400?text=Mouse",
      },
      {
        name: "USB-C Hub 7-in-1",
        description:
          "Multi-port USB-C hub with HDMI, USB 3.0, and SD card reader",
        price: 59.99,
        category: "Accessories",
        stock: 60,
        imageUrl: "https://via.placeholder.com/400x400?text=USB+Hub",
      },
      {
        name: "Webcam 1080p HD",
        description: "Full HD webcam with auto-focus and built-in microphone",
        price: 79.99,
        category: "Electronics",
        stock: 40,
        imageUrl: "https://via.placeholder.com/400x400?text=Webcam",
      },
      {
        name: "Desk Organizer Set",
        description: "5-piece desk organizer set in bamboo",
        price: 24.99,
        category: "Office",
        stock: 120,
        imageUrl: "https://via.placeholder.com/400x400?text=Organizer",
      },
      {
        name: "Smart Watch Fitness Tracker",
        description: "Water-resistant fitness tracker with heart rate monitor",
        price: 149.99,
        category: "Electronics",
        stock: 25,
        imageUrl: "https://via.placeholder.com/400x400?text=Smart+Watch",
      },
      {
        name: "Portable Charger 20000mAh",
        description: "High-capacity power bank with fast charging",
        price: 44.99,
        category: "Electronics",
        stock: 80,
        imageUrl: "https://via.placeholder.com/400x400?text=Power+Bank",
      },
      {
        name: "Blue Light Blocking Glasses",
        description: "Reduce eye strain from screen time",
        price: 29.99,
        category: "Accessories",
        stock: 90,
        imageUrl: "https://via.placeholder.com/400x400?text=Glasses",
      },
    ]);
    console.log(`✅ Created ${products.length} products\n`);

    // Create Events
    console.log("📅 Creating events...");
    const events = await Event.create([
      {
        title: "Team Sprint Planning",
        description: "Plan sprint goals and assign tasks for next 2 weeks",
        startDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 1 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000
        ),
        location: "Conference Room A",
        user: regularUser._id,
      },
      {
        title: "Client Presentation",
        description: "Present Q4 results to stakeholders",
        startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 3 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000
        ),
        location: "Virtual - Zoom",
        user: regularUser._id,
      },
      {
        title: "Dentist Appointment",
        description: "Regular checkup and cleaning",
        startDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 5 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000
        ),
        location: "Dr. Smith's Dental Clinic",
        user: regularUser._id,
      },
      {
        title: "Yoga Class",
        description: "Evening yoga session for beginners",
        startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 2 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000
        ),
        location: "Wellness Center",
        user: user2._id,
      },
      {
        title: "Code Review Session",
        description: "Weekly code review with team",
        startDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 4 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000
        ),
        location: "Office - Meeting Room 3",
        user: adminUser._id,
      },
    ]);
    console.log(`✅ Created ${events.length} events\n`);

    // Create Short URLs
    console.log("🔗 Creating short URLs...");
    const urls = await ShortUrl.create([
      {
        originalUrl: "https://github.com/facebook/react",
        shortCode: "react",
        clicks: 125,
        user: regularUser._id,
      },
      {
        originalUrl: "https://www.mongodb.com/docs/manual/",
        shortCode: "mongodb-docs",
        clicks: 87,
        user: regularUser._id,
      },
      {
        originalUrl: "https://tailwindcss.com/docs",
        shortCode: "tailwind",
        clicks: 203,
        user: adminUser._id,
      },
      {
        originalUrl: "https://socket.io/docs/v4/",
        shortCode: "socketio",
        clicks: 56,
        user: regularUser._id,
      },
    ]);
    console.log(`✅ Created ${urls.length} short URLs\n`);

    // Create Notifications
    console.log("🔔 Creating notifications...");
    const notifications = await Notification.create([
      {
        title: "Welcome to Task Manager Pro!",
        message:
          "Your account has been successfully created. Start by creating your first task!",
        type: "success",
        read: false,
        user: regularUser._id,
      },
      {
        title: "Task Due Soon",
        message: "Your task 'Complete project proposal' is due in 2 days",
        type: "warning",
        read: false,
        user: regularUser._id,
      },
      {
        title: "New Comment on Your Post",
        message:
          "Someone commented on your blog post 'Getting Started with React'",
        type: "info",
        read: true,
        user: regularUser._id,
      },
      {
        title: "Product Back in Stock",
        message: "Wireless Bluetooth Headphones are now available",
        type: "info",
        read: false,
        user: regularUser._id,
      },
      {
        title: "System Maintenance",
        message: "Scheduled maintenance on Sunday 2AM-4AM EST",
        type: "warning",
        read: false,
        user: adminUser._id,
      },
    ]);
    console.log(`✅ Created ${notifications.length} notifications\n`);

    // Create Chat Messages
    console.log("💬 Creating chat messages...");
    const messages = await Message.create([
      {
        content: "Hey everyone! Welcome to the general chat room!",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Hi! Thanks for setting this up!",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Great to be here! Looking forward to collaborating.",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Don't forget about tomorrow's meeting at 10 AM",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Got it! I'll be there.",
        sender: regularUser._id,
        room: "general",
      },
    ]);
    console.log(`✅ Created ${messages.length} chat messages\n`);

    // Create Shopping Carts
    console.log("🛒 Creating shopping carts...");
    const carts = await Cart.create([
      {
        user: regularUser._id,
        items: [
          {
            product: products[0]._id,
            quantity: 1,
            price: products[0].price,
          },
          {
            product: products[2]._id,
            quantity: 2,
            price: products[2].price,
          },
        ],
      },
      {
        user: user2._id,
        items: [
          {
            product: products[5]._id,
            quantity: 1,
            price: products[5].price,
          },
        ],
      },
    ]);
    console.log(`✅ Created ${carts.length} shopping carts\n`);

    // Summary
    console.log("═══════════════════════════════════════");
    console.log("🎉 Database seeding completed successfully!\n");
    console.log("📊 Summary:");
    console.log(`   👥 Users:          ${3}`);
    console.log(`   🏷️  Categories:     ${categories.length}`);
    console.log(`   ✅ Tasks:          ${tasks.length}`);
    console.log(`   📝 Blog Posts:     ${posts.length}`);
    console.log(`   🛍️  Products:       ${products.length}`);
    console.log(`   📅 Events:         ${events.length}`);
    console.log(`   🔗 Short URLs:     ${urls.length}`);
    console.log(`   🔔 Notifications:  ${notifications.length}`);
    console.log(`   💬 Messages:       ${messages.length}`);
    console.log(`   🛒 Carts:          ${carts.length}`);
    console.log("═══════════════════════════════════════\n");

    console.log("📝 Test Credentials:");
    console.log("   🔐 Admin:");
    console.log("      Email: admin@taskmanager.com");
    console.log("      Password: admin123");
    console.log("");
    console.log("   👤 Regular User:");
    console.log("      Email: john@example.com");
    console.log("      Password: password123");
    console.log("");
    console.log("   👤 User 2:");
    console.log("      Email: jane@example.com");
    console.log("      Password: password123");
    console.log("═══════════════════════════════════════\n");
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
};

const runSeed = async () => {
  await connectDB();
  await seedData();
  await mongoose.disconnect();
  console.log("👋 Disconnected from MongoDB");
  console.log("✅ Seeding complete! You can now login and test the app.\n");
  process.exit(0);
};

runSeed();
