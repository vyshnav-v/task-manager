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
      {
        title: "Refactor authentication module",
        description: "Update JWT implementation and add refresh tokens",
        status: "in-progress",
        priority: "high",
        dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: adminUser._id,
      },
      {
        title: "Write unit tests for API",
        description: "Achieve 80% code coverage on backend routes",
        status: "pending",
        priority: "high",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: regularUser._id,
      },
      {
        title: "Design new landing page",
        description: "Create mockups for homepage redesign",
        status: "in-progress",
        priority: "medium",
        dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: user2._id,
      },
      {
        title: "Fix mobile responsive issues",
        description: "Address layout problems on tablets and phones",
        status: "pending",
        priority: "high",
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: user2._id,
      },
      {
        title: "Optimize database queries",
        description: "Add indexes and improve slow queries",
        status: "in-progress",
        priority: "medium",
        dueDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: adminUser._id,
      },
      {
        title: "Set up CI/CD pipeline",
        description: "Configure GitHub Actions for automated deployments",
        status: "pending",
        priority: "high",
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: adminUser._id,
      },
      {
        title: "Read 'Clean Code' book",
        description: "Finish chapters 5-8 this week",
        status: "in-progress",
        priority: "low",
        category: categories[1]._id,
        user: regularUser._id,
      },
      {
        title: "Organize home office",
        description: "Declutter desk and organize cables",
        status: "pending",
        priority: "low",
        category: categories[1]._id,
        user: regularUser._id,
      },
      {
        title: "Prepare presentation slides",
        description: "Create slides for client demo meeting",
        status: "pending",
        priority: "high",
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: regularUser._id,
      },
      {
        title: "Update dependencies",
        description: "Upgrade npm packages to latest stable versions",
        status: "pending",
        priority: "medium",
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: adminUser._id,
      },
      {
        title: "Medical checkup",
        description: "Annual health screening and blood tests",
        status: "pending",
        priority: "high",
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        category: categories[4]._id,
        user: user2._id,
      },
      {
        title: "Learn Docker basics",
        description: "Complete Docker fundamentals course",
        status: "in-progress",
        priority: "medium",
        category: categories[1]._id,
        user: user2._id,
      },
      {
        title: "Backup project files",
        description: "Create backup of important documents and code",
        status: "pending",
        priority: "medium",
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        category: categories[2]._id,
        user: regularUser._id,
      },
      {
        title: "Meal prep for the week",
        description: "Cook and pack meals for Monday-Friday",
        status: "pending",
        priority: "low",
        category: categories[1]._id,
        user: user2._id,
      },
      {
        title: "Fix CSS styling bugs",
        description: "Address alignment issues on product page",
        status: "in-progress",
        priority: "medium",
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: user2._id,
      },
      {
        title: "Research competitor features",
        description: "Analyze top 5 competitor products and features",
        status: "pending",
        priority: "low",
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: adminUser._id,
      },
      {
        title: "Implement dark mode",
        description: "Add dark theme option to application",
        status: "pending",
        priority: "low",
        dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: user2._id,
      },
      {
        title: "Schedule team building event",
        description: "Plan and book venue for quarterly team outing",
        status: "pending",
        priority: "medium",
        dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        category: categories[1]._id,
        user: adminUser._id,
      },
      {
        title: "Morning run 5K",
        description: "Complete 5 kilometer run before breakfast",
        status: "completed",
        priority: "low",
        category: categories[4]._id,
        user: regularUser._id,
      },
      {
        title: "Water plants",
        description: "Water all indoor and outdoor plants",
        status: "completed",
        priority: "low",
        category: categories[1]._id,
        user: user2._id,
      },
      {
        title: "Review security vulnerabilities",
        description: "Audit codebase for security issues",
        status: "pending",
        priority: "high",
        dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
        user: adminUser._id,
      },
      {
        title: "Create API documentation",
        description: "Document all REST endpoints with examples",
        status: "in-progress",
        priority: "medium",
        dueDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
        category: categories[0]._id,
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
      {
        title: "Mastering Async/Await in JavaScript",
        content:
          "Asynchronous programming is essential in modern JavaScript. Learn how to write clean, readable async code using async/await. We'll cover error handling, parallel execution, and common pitfalls to avoid...",
        author: adminUser._id,
      },
      {
        title: "CSS Grid vs Flexbox: When to Use Each",
        content:
          "CSS Grid and Flexbox are both powerful layout systems, but they serve different purposes. This guide will help you understand when to use Grid for 2D layouts and Flexbox for 1D arrangements...",
        author: user2._id,
      },
      {
        title: "Optimizing React Performance",
        content:
          "Performance optimization in React can seem complex, but with the right techniques, you can build blazing-fast applications. We'll explore React.memo, useMemo, useCallback, and code splitting strategies...",
        author: regularUser._id,
      },
      {
        title: "Understanding REST vs GraphQL",
        content:
          "REST has been the standard for API design, but GraphQL is gaining popularity. Let's compare both approaches, discuss their pros and cons, and help you decide which is right for your project...",
        author: adminUser._id,
      },
      {
        title: "Docker for JavaScript Developers",
        content:
          "Docker containers make deploying JavaScript applications easier and more reliable. Learn how to containerize your Node.js apps, create multi-stage builds, and use Docker Compose for local development...",
        author: regularUser._id,
      },
      {
        title: "Advanced TypeScript Patterns",
        content:
          "Take your TypeScript skills to the next level with advanced patterns like conditional types, mapped types, template literal types, and utility types. These patterns will make your code more type-safe and maintainable...",
        author: user2._id,
      },
      {
        title: "Building a CI/CD Pipeline with GitHub Actions",
        content:
          "Continuous integration and deployment don't have to be complicated. GitHub Actions provides a powerful, easy-to-use platform for automating your workflow. Learn how to set up automated testing, linting, and deployment...",
        author: adminUser._id,
      },
      {
        title: "Web Security Best Practices",
        content:
          "Security should be a top priority for any web application. This comprehensive guide covers XSS prevention, CSRF protection, secure authentication, content security policies, and other essential security measures...",
        author: regularUser._id,
      },
      {
        title: "Introduction to Next.js 14",
        content:
          "Next.js 14 introduces groundbreaking features like Server Components, improved routing with the App Router, and enhanced performance optimizations. Discover how these features can revolutionize your React development...",
        author: user2._id,
      },
      {
        title: "Testing Strategies for Frontend Applications",
        content:
          "A solid testing strategy is crucial for maintainable code. Learn about unit testing with Jest, integration testing with Testing Library, E2E testing with Playwright, and how to balance test coverage with development speed...",
        author: adminUser._id,
      },
      {
        title: "Microservices Architecture Explained",
        content:
          "Microservices offer flexibility and scalability, but they also introduce complexity. This guide covers service decomposition, inter-service communication, data management, and when microservices might not be the right choice...",
        author: regularUser._id,
      },
      {
        title: "Modern CSS Features You Should Know",
        content:
          "CSS has evolved significantly in recent years. Explore container queries, cascade layers, :has() selector, color-mix(), and other modern CSS features that will change how you write stylesheets...",
        author: user2._id,
      },
      {
        title: "Building Progressive Web Apps (PWAs)",
        content:
          "PWAs combine the best of web and native apps. Learn how to implement service workers, create app manifests, enable offline functionality, and provide an app-like experience in the browser...",
        author: adminUser._id,
      },
      {
        title: "Database Indexing Strategies",
        content:
          "Proper indexing can make or break application performance. Understand different index types, when to use compound indexes, how to analyze query performance, and strategies for optimizing database queries...",
        author: regularUser._id,
      },
      {
        title: "React Server Components Deep Dive",
        content:
          "React Server Components represent a paradigm shift in how we build React applications. Explore how they work, their benefits for performance and bundle size, and best practices for integrating them into your projects...",
        author: user2._id,
      },
      {
        title: "API Rate Limiting and Throttling",
        content:
          "Protecting your API from abuse is essential. Learn different rate limiting strategies, implement token bucket algorithms, use Redis for distributed rate limiting, and provide clear feedback to API consumers...",
        author: adminUser._id,
      },
      {
        title: "Git Workflows for Teams",
        content:
          "Effective Git workflows improve team collaboration and code quality. Compare Git Flow, GitHub Flow, and trunk-based development. Learn best practices for branching, merging, and handling conflicts...",
        author: regularUser._id,
      },
      {
        title: "Understanding JavaScript Event Loop",
        content:
          "The event loop is at the heart of JavaScript's asynchronous behavior. Dive deep into the call stack, task queue, microtasks, and macrotasks. Understanding this will make you a better JavaScript developer...",
        author: user2._id,
      },
      {
        title: "WebSockets vs Server-Sent Events",
        content:
          "Real-time communication is crucial for modern apps. Compare WebSockets and Server-Sent Events, understand their use cases, and learn when to choose each technology for your application...",
        author: adminUser._id,
      },
      {
        title: "Responsive Design Principles",
        content:
          "Creating responsive layouts is more than just media queries. Learn mobile-first design, fluid typography, responsive images, and how to test across different devices and screen sizes...",
        author: regularUser._id,
      },
      {
        title: "Error Handling in Node.js",
        content:
          "Robust error handling prevents crashes and improves user experience. Explore synchronous and asynchronous error handling, custom error classes, error middleware in Express, and monitoring strategies...",
        author: user2._id,
      },
      {
        title: "Web Performance Optimization",
        content:
          "Speed matters. Learn how to optimize images, minimize JavaScript bundles, implement lazy loading, use CDNs effectively, and measure performance with tools like Lighthouse and WebPageTest...",
        author: adminUser._id,
      },
      {
        title: "Authentication vs Authorization",
        content:
          "Security is multi-layered. Understand the difference between authentication and authorization, implement JWT tokens, use refresh tokens, and design role-based access control systems...",
        author: regularUser._id,
      },
      {
        title: "Building Design Systems",
        content:
          "Design systems ensure consistency across products. Learn how to create reusable components, establish design tokens, document your system, and maintain it as your product evolves...",
        author: user2._id,
      },
      {
        title: "Serverless Architecture with AWS Lambda",
        content:
          "Serverless computing eliminates infrastructure management. Explore AWS Lambda, API Gateway, DynamoDB, and how to build scalable serverless applications. Learn about cold starts and optimization techniques...",
        author: adminUser._id,
      },
      {
        title: "Code Review Best Practices",
        content:
          "Code reviews improve quality and share knowledge. Learn how to give constructive feedback, what to look for in reviews, automating checks, and creating a positive review culture...",
        author: regularUser._id,
      },
      {
        title: "Accessibility in Web Development",
        content:
          "Web accessibility ensures everyone can use your application. Learn about ARIA attributes, keyboard navigation, screen reader support, color contrast, and tools for testing accessibility...",
        author: user2._id,
      },
      {
        title: "Caching Strategies for Web Apps",
        content:
          "Effective caching improves performance and reduces server load. Explore browser caching, CDN caching, Redis caching, cache invalidation strategies, and when to use different caching approaches...",
        author: adminUser._id,
      },
      {
        title: "Building Scalable APIs",
        content:
          "Designing APIs for scale requires careful planning. Learn about pagination, filtering, versioning, documentation, and how to design APIs that can grow with your application...",
        author: regularUser._id,
      },
      {
        title: "The Future of JavaScript",
        content:
          "JavaScript continues to evolve rapidly. Explore upcoming features like pattern matching, pipeline operators, records and tuples, and temporal API. Understand how these features will shape future development...",
        author: user2._id,
      },
    ]);
    console.log(`✅ Created ${posts.length} blog posts\n`);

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
      {
        title: "Product Demo Webinar",
        description: "Showcase new features to potential customers",
        startDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 6 * 24 * 60 * 60 * 1000 + 1.5 * 60 * 60 * 1000
        ),
        location: "Virtual - Teams",
        user: adminUser._id,
      },
      {
        title: "Team Lunch",
        description: "Monthly team bonding lunch",
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 7 * 24 * 60 * 60 * 1000 + 1.5 * 60 * 60 * 1000
        ),
        location: "Italian Restaurant Downtown",
        user: adminUser._id,
      },
      {
        title: "Security Training Workshop",
        description: "Mandatory cybersecurity awareness training",
        startDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 8 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000
        ),
        location: "Training Room 2",
        user: adminUser._id,
      },
      {
        title: "Doctor Appointment",
        description: "Annual physical examination",
        startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 10 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000
        ),
        location: "City Medical Center",
        user: user2._id,
      },
      {
        title: "Frontend Architecture Meeting",
        description: "Discuss React component structure and state management",
        startDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 9 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000
        ),
        location: "Conference Room B",
        user: user2._id,
      },
      {
        title: "API Design Review",
        description: "Review RESTful API endpoints and documentation",
        startDate: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 11 * 24 * 60 * 60 * 1000 + 1.5 * 60 * 60 * 1000
        ),
        location: "Virtual - Google Meet",
        user: regularUser._id,
      },
      {
        title: "Fitness Bootcamp",
        description: "Outdoor fitness training session",
        startDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 12 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000
        ),
        location: "City Park",
        user: user2._id,
      },
      {
        title: "Database Migration Planning",
        description: "Plan PostgreSQL to MongoDB migration strategy",
        startDate: new Date(Date.now() + 13 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 13 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000
        ),
        location: "Conference Room A",
        user: adminUser._id,
      },
      {
        title: "UX Research Session",
        description: "User testing for new interface design",
        startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 14 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000
        ),
        location: "UX Lab",
        user: user2._id,
      },
      {
        title: "Budget Planning Meeting",
        description: "Q1 budget allocation discussion",
        startDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 15 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000
        ),
        location: "Executive Conference Room",
        user: adminUser._id,
      },
      {
        title: "React Native Workshop",
        description: "Mobile development best practices workshop",
        startDate: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 16 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000
        ),
        location: "Training Center",
        user: regularUser._id,
      },
      {
        title: "Coffee Chat with CEO",
        description: "Informal Q&A session with leadership",
        startDate: new Date(Date.now() + 17 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 17 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000
        ),
        location: "Cafeteria",
        user: adminUser._id,
      },
      {
        title: "Performance Review Meeting",
        description: "Quarterly performance evaluation",
        startDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 18 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000
        ),
        location: "Manager's Office",
        user: regularUser._id,
      },
      {
        title: "DevOps Pipeline Setup",
        description: "Configure CI/CD pipeline for new microservice",
        startDate: new Date(Date.now() + 19 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 19 * 24 * 60 * 60 * 1000 + 2.5 * 60 * 60 * 1000
        ),
        location: "DevOps Room",
        user: adminUser._id,
      },
      {
        title: "Hackathon Kickoff",
        description: "Internal innovation hackathon begins",
        startDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 21 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000
        ),
        location: "Main Office Hall",
        user: adminUser._id,
      },
      {
        title: "Swimming Lessons",
        description: "Beginner swimming class",
        startDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 20 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000
        ),
        location: "Community Pool",
        user: user2._id,
      },
      {
        title: "Tech Talk: Microservices",
        description: "Brown bag session on microservices architecture",
        startDate: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 22 * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000
        ),
        location: "Auditorium",
        user: regularUser._id,
      },
      {
        title: "Car Service Appointment",
        description: "Regular vehicle maintenance",
        startDate: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 23 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000
        ),
        location: "Auto Service Center",
        user: regularUser._id,
      },
      {
        title: "Design System Sync",
        description: "Align on component library updates",
        startDate: new Date(Date.now() + 24 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 24 * 24 * 60 * 60 * 1000 + 1.5 * 60 * 60 * 1000
        ),
        location: "Design Studio",
        user: user2._id,
      },
      {
        title: "Team Building Activity",
        description: "Escape room team challenge",
        startDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
        endDate: new Date(
          Date.now() + 25 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000
        ),
        location: "Escape Room Downtown",
        user: adminUser._id,
      },
    ]);
    console.log(`✅ Created ${events.length} events\n`);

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
        title: "Welcome to Task Manager!",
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
      {
        title: "New Team Member",
        message: "Welcome Jane Smith to the team!",
        type: "success",
        read: false,
        user: adminUser._id,
      },
      {
        title: "Code Review Needed",
        message: "3 pull requests are waiting for your review",
        type: "info",
        read: false,
        user: regularUser._id,
      },
      {
        title: "Meeting Reminder",
        message: "Team Sprint Planning starts in 1 hour",
        type: "warning",
        read: false,
        user: regularUser._id,
      },
      {
        title: "New Product Added",
        message: "Admin added a new product: Mechanical Keyboard RGB",
        type: "success",
        read: false,
        user: user2._id,
      },
      {
        title: "Security Alert",
        message: "Please update your password - it's been 90 days",
        type: "error",
        read: false,
        user: user2._id,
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
      {
        content: "Has anyone tested the new features yet?",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Yes! The infinite scroll is working perfectly 🎉",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "That's great news! Let me check it out.",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "The performance improvements are really noticeable",
        sender: user2._id,
        room: "general",
      },
      {
        content: "I agree! The app feels much snappier now",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Quick reminder: code review due by EOD",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "On it! Already halfway through",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Same here, just a few more files to review",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Anyone up for a coffee break in 10 mins?",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Sure! I could use a break",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Count me in! ☕",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "The new blog posts look fantastic!",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Thanks! Spent a lot of time on those",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "It shows! Great job everyone",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Are we still on track for the Friday deployment?",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Yes, all tests are passing. We're good to go!",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Excellent! I'll prepare the deployment checklist",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Has anyone seen the latest TypeScript features?",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Yeah, the new type inference is amazing!",
        sender: user2._id,
        room: "general",
      },
      {
        content: "We should consider upgrading to the latest version",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Quick question: who's handling the database migration?",
        sender: user2._id,
        room: "general",
      },
      {
        content: "I've got it covered. Running final tests now",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Perfect! Let me know if you need any help",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "The new notification system is so much better!",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Agreed! Real-time updates are a game changer",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Thanks for the positive feedback! 🙌",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Don't forget to update your local .env file",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Oh right, I need to do that. Thanks for the reminder!",
        sender: user2._id,
        room: "general",
      },
      {
        content: "The documentation updates are live now",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Great! I'll share it with the team",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Has anyone tested on mobile devices yet?",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Yes, works perfectly on iOS and Android",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Awesome! That was one of my main concerns",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "The infinite scroll on chat is so smooth!",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Right? Loading older messages is seamless",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Really proud of how this turned out",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Quick heads up: server maintenance tonight at midnight",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "How long will it be down?",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Should be about 30 minutes max",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Not bad. I'll let the users know",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "The cart functionality is working great now",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Yeah, fixed that pesky bug with item quantities",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Nice work! That was a tricky one",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Anyone want to grab lunch together?",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Sure! Pizza?",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Pizza sounds perfect! 🍕",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "The new UI components are beautiful",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Thanks! Really happy with the design system",
        sender: user2._id,
        room: "general",
      },
      {
        content: "The consistency across pages is impressive",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Remember to commit your changes before EOD",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Already done! Pushed everything an hour ago",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Same here. All caught up",
        sender: user2._id,
        room: "general",
      },
      {
        content: "The loading states look much better now",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Added some nice skeleton loaders",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "It really improves the perceived performance",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Quick question: are we using Redis for caching?",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Not yet, but it's on the roadmap",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Good to know. Could really help with performance",
        sender: user2._id,
        room: "general",
      },
      {
        content: "The error handling is much more robust now",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Yeah, spent a lot of time on that",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "It shows! Haven't seen any unexpected crashes",
        sender: adminUser._id,
        room: "general",
      },
      {
        content: "Anyone else excited about the upcoming features?",
        sender: user2._id,
        room: "general",
      },
      {
        content: "Absolutely! Can't wait to start on the next sprint",
        sender: regularUser._id,
        room: "general",
      },
      {
        content: "Same here! Lots of cool stuff planned",
        sender: adminUser._id,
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
