import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { User } from "../src/models/user.model";
import { Event } from "../src/models/events.model";
import { Blog } from "../src/models/blog.model";
import { Attendance } from "../src/models/attendance.model";
import { Register } from "../src/models/registration.mode";
import { FeedBack } from "../src/models/feedback.model";

// 1. Safe environment variable loader (support both Bun auto-load and fallback)
const loadEnvIfMissing = () => {
  if (process.env.MONGO_URI) return;

  const possibleEnvPaths = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), "server/.env"),
    path.resolve(__dirname, "../.env"),
  ];

  for (const envPath of possibleEnvPaths) {
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf-8");
      for (const line of content.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eqIdx = trimmed.indexOf("=");
        if (eqIdx !== -1) {
          const key = trimmed.slice(0, eqIdx).trim();
          const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
          if (!process.env[key]) {
            process.env[key] = val;
          }
        }
      }
      break;
    }
  }
};

loadEnvIfMissing();

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ Error: MONGO_URI is missing in your server/.env file.");
  console.error("Please add MONGO_URI to server/.env before running this seed script.");
  process.exit(1);
}

// 2. Sample data definition (including requested missing image & very long text edge cases)

const SEED_TAG = "[MASC_SEED]";

const SAMPLE_USERS = [
  {
    moodleID: "10000001",
    name: "Ada Lovelace",
    role: "ADMIN",
    password: "password123",
    year: "BE",
    division: "A",
    department: "COMP",
  },
  {
    moodleID: "20000002",
    name: "Alan Turing",
    role: "ORGANIZOR",
    password: "password123",
    year: "TE",
    division: "B",
    department: "IT",
  },
  {
    moodleID: "30000003",
    name: "Marie Curie",
    role: "USER",
    password: "password123",
    year: "SE",
    division: "A",
    department: "DS",
  },
];

// Rich, realistic long text covering astronomy, mathematics, and club history (650+ words)
const VERY_LONG_EVENT_DESCRIPTION = `
Welcome to the Cosmic Horizons and Quantum Frontiers Symposium, the flagship interdisciplinary symposium hosted by the Maths and Applied Sciences Club (MASC) at A. P. Shah Institute of Technology.

### The Vision
Throughout human history, mathematics has served as the universal language through which humanity deciphers the underlying architecture of the cosmos. From Archimedes estimating the sands of the universe and Newton deriving the calculus of planetary orbits, to Albert Einstein re-imagining gravity as the curvature of four-dimensional Riemannian spacetime, progress in physics has always walked hand in hand with revolutions in pure and applied mathematics.

This comprehensive day-long symposium bridges the gap between theoretical mathematical elegance and real-world astronomical exploration. Designed for students across all engineering disciplines—including Computer Science, Artificial Intelligence, Data Science, Information Technology, Mechanical, and Civil Engineering—this symposium presents deep-dive lectures, computational workshops, and hands-on laboratory sessions.

### Detailed Session Breakdown

#### Session 1: Differential Geometry and Relativistic Astrophysics (10:00 AM – 11:30 AM)
We begin by establishing the geometric foundation of Einstein's Field Equations:
G_μν + Λ g_μν = (8πG / c^4) T_μν
Attendees will explore tensors, Christoffel connection coefficients, geodesic deviation, and the Schwarzschild metric describing non-rotating black holes. We will also investigate recent observational breakthroughs from gravitational wave interferometry (LIGO-Virgo-KAGRA) and the Event Horizon Telescope's direct imaging of supermassive black holes at the centers of Messier 87 and Sagittarius A*.

#### Session 2: Quantum Information & Computational Topology (11:45 AM – 1:15 PM)
Shifting our gaze from cosmological scales to subatomic regimes, we explore quantum state vectors living in complex Hilbert spaces. Topics include quantum entanglement, density matrices, Von Neumann entropy, and topological quantum computing with non-Abelian anyons. We will review how linear algebraic decomposition (SVD, QR, and Eigendecomposition) powers contemporary quantum simulations and Shor's / Grover's quantum algorithms.

#### Networking Luncheon & Poster Session (1:15 PM – 2:15 PM)
Interact with visiting professors, industry researchers, and club peers over lunch in the college central quad. Review undergraduate research projects spanning numerical fluid simulations, orbital mechanics software, and machine learning models for exoplanet transit detection.

#### Session 3: Hands-on Computational Astro-Statistics Lab (2:15 PM – 4:00 PM)
Bring your laptops! In this interactive coding lab, participants will utilize NumPy, SciPy, and Astropy in Jupyter notebooks to process real telescope spectroscopic datasets from the James Webb Space Telescope (JWST) and IceCube Neutrino Observatory in Antarctica. You will learn to perform Fourier filtering, power spectrum estimation, and Monte Carlo Markov Chain (MCMC) parameter estimation for galactic rotation curves and dark matter density halos.

#### Concluding Panel: Careers in Applied Science & Higher Academia (4:15 PM – 5:00 PM)
Our distinguished speakers will discuss research fellowships, graduate studies (MS/PhD in India and abroad), competitive exams, open-source scientific software contributions, and industrial R&D career trajectories in aerospace, quantum computing, and quantitative analysis.

### Prerequisites & Preparation
No prior mastery of tensor calculus is required; an open mind, curiosity, and foundational understanding of multivariable calculus and linear algebra are all you need. Complimentary lecture notes, problem sets, and digital badges will be provided to all registered attendees upon verification of attendance.
`.trim();

const VERY_LONG_BLOG_CONTENT = `
# The Geometry of Space-Time: From Non-Euclidean Metrics to General Relativity

## 1. Introduction: The Death of Flat Space
For more than two millennia, Euclid's *Elements* reigned supreme as the undisputed blueprint of physical reality. Space was assumed to be flat, infinite, and homogeneous—a static three-dimensional stage upon which Newtonian forces acted instantaneously across vast distances. 

However, beneath Euclid's elegant postulates lay a subtle, haunting dilemma: the Fifth Postulate, commonly known as the **Parallel Postulate**. For centuries, mathematicians attempted to prove that through a point not on a given line, there passes one and only one parallel line. Every attempt to prove it from the first four axioms failed.

It was not until the nineteenth century that Carl Friedrich Gauss, Nikolai Lobachevsky, and János Bolyai boldly took the leap: what if the parallel postulate is fundamentally false? What if space can curve?

## 2. Riemann's Revolution: Manifolds and Metrics
In 1854, Gauss's brilliant student Bernhard Riemann delivered his historic habilitation lecture in Göttingen: *"Über die Hypothesen, welche der Geometrie zu Grunde liegen"* (On the Hypotheses Which Lie at the Bases of Geometry). 

Riemann generalized curved geometry to arbitrary $n$-dimensional spaces called **manifolds**. In Riemannian geometry, the distance $ds$ between two infinitesimally close coordinates $(x^\mu)$ and $(x^\mu + dx^\mu)$ is defined by the metric tensor $g_{\mu\nu}$:

$$ds^2 = g_{\mu\nu} dx^\mu dx^\nu$$

Here, the metric tensor $g_{\mu\nu}$ encodes all intrinsic geometric information of the space:
- In flat Minkowski spacetime: $\\eta_{\\mu\\nu} = \\text{diag}(-1, 1, 1, 1)$
- In curved spacetime around a spherically symmetric mass $M$, the Schwarzschild metric reveals time dilation and space warping:
$$ds^2 = -\\left(1 - \\frac{2GM}{c^2 r}\\right) c^2 dt^2 + \\left(1 - \\frac{2GM}{c^2 r}\\right)^{-1} dr^2 + r^2 (d\\theta^2 + \\sin^2\\theta d\\phi^2)$$

Notice the singularity at $r_s = 2GM/c^2$—the Schwarzschild event horizon from which even light cannot escape!

## 3. Einstein's Leap: Matter Tells Space How to Curve
When Albert Einstein struggled to formulate a relativistic theory of gravitation between 1907 and 1915, he realized that gravity is not a traditional force propagating through space. Instead, gravity is the manifestation of the curvature of spacetime itself!

With the invaluable mathematical guidance of his close friend Marcel Grossmann, Einstein adopted the Riemannian curvature tensor $R^\rho_{\\sigma\\mu\\nu}$ and the Ricci contraction $R_{\\mu\\nu}$:

$$R_{\\mu\\nu} - \\frac{1}{2} R g_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu}$$

As the physicist John Archibald Wheeler poetically summarized:
> *"Spacetime tells matter how to move; matter tells spacetime how to curve."*

## 4. Modern Experimental Verifications
Over the past century, General Relativity has withstood every experimental challenge with stunning precision:
1. **Precession of Mercury's Perihelion (1915):** Solved the unexplained 43 arcseconds per century anomaly that confounded Newtonian physics.
2. **Gravitational Lensing (1919):** Arthur Eddington's solar eclipse expedition confirmed that starlight bends around the gravitational well of the Sun by exactly $1.75$ arcseconds.
3. **Gravitational Redshift and GPS Satellites:** Without compensating for gravitational time dilation ($\sim 45$ microseconds per day faster in orbit) and special relativistic velocity dilation ($\sim 7$ microseconds per day slower), modern GPS navigation would accumulate kilometers of positional error every single day.
4. **Gravitational Waves (2015):** LIGO detected the ripples in the fabric of spacetime created 1.3 billion light-years away by the collision of two black holes, winning the 2017 Nobel Prize in Physics.
5. **Event Horizon Telescope (2019, 2022):** Direct synchrotron radio images of the black hole shadows in M87* and Sgr A*.

## 5. The Frontier: Quantum Gravity
Despite its triumph, General Relativity remains incomplete. At the Planck scale ($l_P \\approx 1.616 \\times 10^{-35} \\text{ m}$), the smooth, continuous manifold of Riemannian geometry clashes violently with the Heisenberg Uncertainty Principle of Quantum Mechanics. 

Whether the ultimate synthesis will arrive through String Theory, Loop Quantum Gravity, Causal Dynamical Triangulations, or an entirely new mathematical language, one truth remains certain: mathematics will remain our guiding compass as we peer into the deepest mysteries of the universe.
`.trim();

// 3. Main Seeding Logic
const seedDatabase = async () => {
  try {
    console.log("--------------------------------------------------");
    console.log("🌌 MASC Database Seeder");
    console.log("--------------------------------------------------");
    console.log("Connecting to MongoDB Atlas using configured MONGO_URI...");

    await mongoose.connect(MONGO_URI);
    console.log(`✅ Successfully connected to MongoDB host: ${mongoose.connection.host}`);
    console.log(`📂 Database name: ${mongoose.connection.name}`);
    console.log("--------------------------------------------------");

    // Safe re-run cleanup: remove only previous seed test records to prevent duplicate key collisions
    console.log("🧹 Cleaning up any previous seed records (safe re-run)...");

    const seedMoodleIDs = SAMPLE_USERS.map((u) => u.moodleID);
    const existingSeedUsers = await User.find({ moodleID: { $in: seedMoodleIDs } });
    const seedUserIDs = existingSeedUsers.map((u) => u._id);

    const seedEventSlugs = ["cosmic-horizons-symposium", "quantum-computing-deep-dive"];
    const existingSeedEvents = await Event.find({ slug: { $in: seedEventSlugs } });
    const seedEventIDs = existingSeedEvents.map((e) => e._id);

    const seedBlogSlugs = ["the-geometry-of-space-time", "quantum-entanglement-and-bell-inequalities"];

    // Delete existing seed references cleanly
    await FeedBack.deleteMany({
      $or: [{ userID: { $in: seedUserIDs } }, { eventID: { $in: seedEventIDs } }],
    });
    await Register.deleteMany({
      $or: [{ studentID: { $in: seedUserIDs } }, { eventID: { $in: seedEventIDs } }],
    });
    await Attendance.deleteMany({
      $or: [{ studentID: { $in: seedUserIDs } }, { eventID: { $in: seedEventIDs } }],
    });
    await Event.deleteMany({ slug: { $in: seedEventSlugs } });
    await Blog.deleteMany({ slug: { $in: seedBlogSlugs } });
    await User.deleteMany({ moodleID: { $in: seedMoodleIDs } });

    console.log("✨ Clean slate established for seed records.");
    console.log("--------------------------------------------------");

    // 1. Seed Users (Admin, Organizer, Student)
    console.log("👤 Seeding Users (Admin, Organizer, Student)...");
    const createdUsers: any[] = [];
    for (const userData of SAMPLE_USERS) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`   + Created ${user.role.padEnd(9)}: ${user.name} (Moodle ID: ${user.moodleID})`);
    }

    const adminUser = createdUsers.find((u) => u.role === "ADMIN");
    const organizerUser = createdUsers.find((u) => u.role === "ORGANIZOR");
    const studentUser = createdUsers.find((u) => u.role === "USER");

    // 2. Seed Events (including missing image & very long text)
    console.log("\n📅 Seeding Events...");

    const event1 = new Event({
      title: "Cosmic Horizons & Mathematical Physics",
      slug: "cosmic-horizons-symposium",
      date: "2026-12-05",
      time: "10:00 AM - 04:00 PM",
      venue: "Main Auditorium, 4th Floor, APSIT",
      banner: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1200&auto=format&fit=crop&q=80",
      speakers: ["Dr. K. S. Thorne", "Prof. Roger Penrose", "MASC Research Core"],
      description: "An intensive day-long journey exploring the geometric symmetries of the cosmos, general relativity, gravitational wave detection, and observational cosmology with practical Python data analysis sessions.",
      tags: ["astronomy", "physics", "mathematics", "symposium"],
      externalLinks: [
        { name: "Syllabus & Notebooks", link: "https://github.com/masc-apsit" },
        { name: "Live Stream", link: "https://youtube.com/@masc-apsit" },
      ],
      feedbackLink: "https://forms.gle/masc-feedback-sample",
      allowedYears: ["FE", "SE", "TE", "BE"],
      allowedDepartments: ["DS", "AIML", "IT", "COMP", "CIVIL", "MECH"],
      allowedDivisions: ["A", "B", "C"],
      canRegister: true,
      canFeedback: true,
      isPublic: true,
      registerdStudentsID: [],
      attendedStudentsID: [],
      studentFeedbacks: [],
    });
    await event1.save();
    console.log(`   + Created Event (Normal): "${event1.title}" (slug: ${event1.slug})`);

    // Event 2 contains the requested:
    // - Broken/Missing Image URL ("https://example.com/non-existent-broken-image-404.png")
    // - Very Long Text Description (650+ words)
    const event2 = new Event({
      title: "Quantum Computing Deep Dive & Algorithm Lab",
      slug: "quantum-computing-deep-dive",
      date: "2026-12-18",
      time: "02:00 PM - 06:00 PM",
      venue: "Lab 302, Advanced Computing Center, APSIT",
      banner: "https://example.com/non-existent-broken-image-404.png", // MISSING IMAGE INTENTIONAL TEST CASE
      speakers: ["Dr. David Deutsch", "MASC Algorithms Team"],
      description: VERY_LONG_EVENT_DESCRIPTION, // VERY LONG TEXT INTENTIONAL TEST CASE
      tags: ["quantum", "algorithms", "linear-algebra", "hands-on"],
      externalLinks: [
        { name: "Qiskit Repo", link: "https://github.com/masc-apsit/qiskit-intro" },
      ],
      feedbackLink: "https://forms.gle/masc-quantum-feedback",
      allowedYears: ["SE", "TE", "BE"],
      allowedDepartments: ["DS", "AIML", "IT", "COMP"],
      allowedDivisions: ["A", "B"],
      canRegister: true,
      canFeedback: false,
      isPublic: true,
      registerdStudentsID: [],
      attendedStudentsID: [],
      studentFeedbacks: [],
    });
    await event2.save();
    console.log(`   + Created Event (Missing Image & Very Long Text): "${event2.title}" (slug: ${event2.slug})`);

    // 3. Seed Blogs (including Blog of the Month, missing banner image & very long text)
    console.log("\n📝 Seeding Blogs...");

    const blog1 = new Blog({
      title: "The Geometry of Space-Time: From Non-Euclidean Metrics to General Relativity",
      slug: "the-geometry-of-space-time",
      blogOfMonth: true, // Official Blog of the Month (Gold edition story card!)
      writtenBy: "MASC Research Team",
      description: "An exploration of how Gauss and Riemann's differential geometries paved the way for Einstein's revolutionary perspective on gravity as curved spacetime.",
      bannerUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80",
      content: VERY_LONG_BLOG_CONTENT, // VERY LONG TEXT INTENTIONAL TEST CASE
      likedBy: [studentUser._id, organizerUser._id],
    });
    await blog1.save();
    console.log(`   + Created Blog (Blog of the Month & Long Content): "${blog1.title}"`);

    const blog2 = new Blog({
      title: "Quantum Entanglement, Bell Inequalities & The Nobel Breakthrough",
      slug: "quantum-entanglement-and-bell-inequalities",
      blogOfMonth: false,
      writtenBy: "Marie Curie",
      description: "How Alain Aspect, John Clauser, and Anton Zeilinger proved Einstein's 'spooky action at a distance' is an undeniable property of nature.",
      bannerUrl: "https://example.com/broken-blog-banner-404.jpg", // MISSING IMAGE INTENTIONAL TEST CASE
      content: `### Can Quantum Mechanical Description of Physical Reality be Considered Complete?
In 1935, Albert Einstein, Boris Podolsky, and Nathan Rosen published their famous EPR paradox paper, claiming that quantum mechanics must be incomplete because it implies non-local correlations.

Thirty years later, Northern Irish physicist John Stewart Bell derived his groundbreaking inequality:
|E(a, b) - E(a, c)| <= 1 + E(b, c)

If local hidden variables exist, Bell's inequality must hold true. Decades of optical experiments culminating in the 2022 Nobel Prize in Physics conclusively demonstrated that quantum entanglement violates Bell's inequality, confirming that our universe is fundamentally non-local.`,
      likedBy: [adminUser._id],
    });
    await blog2.save();
    console.log(`   + Created Blog (Missing Banner Image): "${blog2.title}"`);

    // 4. Seed Registrations, Attendance, and Feedback (Inter-Collection Relations)
    console.log("\n🔗 Linking Relations (Registration, Attendance & Feedback)...");

    // Register student for Event 1 and Event 2
    const reg1 = new Register({
      studentID: studentUser._id,
      eventID: event1._id,
    });
    await reg1.save();

    const reg2 = new Register({
      studentID: studentUser._id,
      eventID: event2._id,
    });
    await reg2.save();

    // Mark Attendance for student in Event 1
    const att1 = new Attendance({
      studentID: studentUser._id,
      eventID: event1._id,
    });
    await att1.save();

    // Submit Feedback for student in Event 1
    const fb1 = new FeedBack({
      eventID: event1._id,
      userID: studentUser._id,
      satisfaction: "Very Satisfied",
      attendAgain: "Yes",
      instructorFeedback: "Very Satisfied",
      nextTopics: "Advanced Differential Forms, Tensor Calculus & Black Hole Thermodynamics",
      suggestions: "The hands-on computational notebook session was phenomenal! Please conduct a multi-day hackathon on astrophysical data analysis.",
    });
    await fb1.save();

    // Update parent reference arrays
    studentUser.registeredEvents = [event1._id, event2._id];
    studentUser.likedBlogs = [blog1._id];
    await studentUser.save();

    adminUser.likedBlogs = [blog2._id];
    await adminUser.save();

    organizerUser.likedBlogs = [blog1._id];
    await organizerUser.save();

    event1.registerdStudentsID = [studentUser._id];
    event1.attendedStudentsID = [studentUser._id];
    event1.studentFeedbacks = [fb1._id];
    await event1.save();

    event2.registerdStudentsID = [studentUser._id];
    await event2.save();

    console.log("   + Registered Student for both events");
    console.log("   + Logged Attendance for Event 1");
    console.log("   + Stored Feedback for Event 1");
    console.log("   + Updated user-liked blogs & event roster counters");

    console.log("--------------------------------------------------");
    console.log("🎉 All collections successfully seeded!");
    console.log("--------------------------------------------------");
    console.log("📊 Summary of Seed Data:");
    console.log(`   - Users:        ${await User.countDocuments()}`);
    console.log(`   - Events:       ${await Event.countDocuments()} (includes 1 missing image & 1 very long text)`);
    console.log(`   - Blogs:        ${await Blog.countDocuments()} (includes 1 Blog of the Month, 1 missing image & 1 long markdown article)`);
    console.log(`   - Registers:    ${await Register.countDocuments()}`);
    console.log(`   - Attendances:  ${await Attendance.countDocuments()}`);
    console.log(`   - Feedbacks:    ${await FeedBack.countDocuments()}`);
    console.log("--------------------------------------------------");
    console.log("🔑 Default Credentials to Log in on the UI:");
    console.log("   • Admin:     Moodle ID: 10000001 | Password: password123");
    console.log("   • Organizer: Moodle ID: 20000002 | Password: password123");
    console.log("   • Student:   Moodle ID: 30000003 | Password: password123");
    console.log("--------------------------------------------------");

    await mongoose.disconnect();
    console.log("🔌 Database safely disconnected. Done!");
    process.exit(0);
  } catch (err: any) {
    console.error("❌ Seeding failed with an error:");
    console.error(err.message || err);
    process.exit(1);
  }
};

seedDatabase();
