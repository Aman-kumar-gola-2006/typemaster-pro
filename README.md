# ⌨️ TypeMaster Pro

> **A modern, interactive typing practice platform designed to help users improve typing speed, accuracy, consistency, and overall keyboard proficiency.**

🌐 **Live Demo:** https://typewithaman.netlify.app/

📦 **Repository:** https://github.com/Aman-kumar-gola-2006/typemaster-pro

---

## 🚀 About the Project

**TypeMaster Pro** is a modern web-based typing practice application built as a personal development and learning project.

The application provides an interactive typing-test experience where users can practice with dynamically generated text, track their performance, analyze typing statistics, and improve their typing skills over time.

The project focuses not only on functionality but also on creating a **premium, responsive, and engaging user experience** with modern UI effects and interactive components.

> 🎯 **Project Purpose:**
> This project was developed primarily for practice and learning, with a focus on improving frontend development, React architecture, UI/UX implementation, state management, browser storage, animations, and interactive application development.

---

## ✨ Features

### ⌨️ Typing Test

* Real-time typing test
* Dynamic practice paragraphs
* Character-by-character typing validation
* Correct and incorrect character tracking
* Automatic test completion
* Restart and retry functionality
* Real-time performance calculation

### 📊 Performance Statistics

Track important typing metrics including:

* **Words Per Minute (WPM)**
* **Accuracy**
* **Characters Typed**
* **Correct Characters**
* **Incorrect Characters**
* **Test Duration**
* **Performance Summary**

### 📈 Typing History

The application stores previous test results so users can review their performance over time.

History can include:

* WPM
* Accuracy
* Test duration
* Date/time
* Performance results

### 🎨 Modern UI

* Responsive interface
* Modern dashboard
* Interactive cards
* 3D visual effects
* Animated UI elements
* Smooth transitions
* Premium dark-themed experience
* Responsive design for different screen sizes

### ⚙️ Settings

Users can customize their typing experience through application settings.

### ⌨️ Keyboard Shortcuts

Keyboard shortcuts are available to make navigation and testing faster and more convenient.

### 🔊 Audio Feedback

Optional audio feedback provides a more interactive typing experience.

### 💾 Local Storage

Typing history and selected preferences can be stored locally in the browser using Web Storage APIs.

---

## 🛠️ Tech Stack

### Frontend

* **React**
* **TypeScript**
* **Vite**
* **HTML5**
* **CSS3**

### Development

* **Node.js**
* **npm**
* **Git**
* **GitHub**

### Deployment

* **Netlify**

---

## 🏗️ Project Architecture

```text
typemaster/
│
├── public/
│   └── robots.txt
│
├── src/
│   │
│   ├── components/
│   │   ├── Dashboard.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── Header.tsx
│   │   ├── History.tsx
│   │   ├── KeyboardShortcutsModal.tsx
│   │   ├── ResultScreen.tsx
│   │   ├── Settings.tsx
│   │   ├── StatsBar.tsx
│   │   ├── TestSetup.tsx
│   │   ├── ThreeBackground.tsx
│   │   ├── Timer.tsx
│   │   └── TypingTest.tsx
│   │
│   ├── data/
│   │   └── paragraphs.ts
│   │
│   ├── hooks/
│   │   ├── use3DCardTilt.ts
│   │   └── useAnimatedNumber.ts
│   │
│   ├── utils/
│   │   ├── audio.ts
│   │   ├── randomText.ts
│   │   ├── storage.ts
│   │   └── typingCalculations.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   ├── types.ts
│   └── index.css
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vercel.json
└── README.md
```

---

## 🧮 How Typing Performance Is Calculated

### Words Per Minute

WPM is calculated using the standard typing-test approach based on the number of characters typed and elapsed time.

```text
WPM = (Characters Typed / 5) / Time in Minutes
```

### Accuracy

```text
Accuracy = (Correct Characters / Total Characters Typed) × 100
```

These calculations provide a simple and widely used way to evaluate typing performance.

---

## 💻 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Aman-kumar-gola-2006/typemaster-pro.git
```

### 2. Navigate to the Project

```bash
cd typemaster-pro
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

The application will be available at the local development URL provided by Vite, usually:

```text
http://localhost:5173
```

### 5. Build for Production

```bash
npm run build
```

### 6. Preview Production Build

```bash
npm run preview
```

---

## 🌐 Live Application

Try the application online:

**https://typewithaman.netlify.app/**

---

## 📸 Application Highlights

The application includes several interactive sections:

* 🏠 Dashboard
* ⌨️ Typing Test
* 📊 Performance Statistics
* 📜 Typing History
* ⚙️ Settings
* ⌨️ Keyboard Shortcuts
* 🎨 Interactive 3D Background
* 🔊 Audio Feedback

---

## 🎯 Learning Objectives

This project was created as a practical learning exercise to strengthen my understanding of modern frontend development.

Through this project, I practiced:

* React component architecture
* TypeScript
* React Hooks
* State management
* Custom hooks
* Event handling
* Keyboard event handling
* Browser Local Storage
* Performance calculations
* Responsive UI development
* Interactive animations
* 3D visual effects
* Error handling
* Application deployment
* Git and GitHub workflow

---

## 🔮 Future Improvements

Some features that could be added in future versions include:

* [ ] User authentication
* [ ] Cloud-based typing history
* [ ] Global leaderboard
* [ ] Multiplayer typing races
* [ ] Daily typing challenges
* [ ] Custom paragraph creation
* [ ] Multiple languages
* [ ] Advanced performance analytics
* [ ] Typing heatmaps
* [ ] Personal achievements and badges
* [ ] User profiles
* [ ] Competitive ranking system
* [ ] More typing modes
* [ ] Mobile-optimized typing experience

---

## 🤝 Contributing

This project was created primarily for learning and practice, but suggestions and improvements are welcome.

If you would like to contribute:

```bash
git fork
```

Create your feature branch:

```bash
git checkout -b feature/your-feature
```

Commit your changes:

```bash
git commit -m "Add your feature"
```

Push your branch:

```bash
git push origin feature/your-feature
```

Then open a Pull Request.

---

## 📄 License

This project is available for educational and personal learning purposes.

See the `LICENSE` file for more information.

---

## 👨‍💻 Author

### Aman Kumar Gola

**Java Full Stack Developer | Software Developer**

I enjoy building practical applications and learning modern technologies through hands-on projects.

### Connect With Me

* 🌐 **Portfolio:** https://amankumargola.in/
* 💼 **LinkedIn:** https://www.linkedin.com/in/aman-kumar-gola-08872b25b
* 🐙 **GitHub:** https://github.com/Aman-kumar-gola-2006

---

## ⭐ Support

If you find this project useful or interesting, consider giving the repository a ⭐ on GitHub.

It helps support the project and motivates me to continue improving it.

---

<div align="center">

### ⌨️ Type Faster. Type Better. Master Every Keystroke.

**Built with ❤️ by Aman Kumar Gola**

</div>
