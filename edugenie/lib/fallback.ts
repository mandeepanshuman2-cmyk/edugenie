import type { TranscriptItem } from './transcript';

export const FALLBACK_VIDEO_URL = 'https://www.youtube.com/watch?v=zOjov-2OZ0E';

export const FALLBACK_TRANSCRIPT = `Welcome to this comprehensive programming tutorial. Today, we are going to learn the fundamentals of computer science and programming using Python. Python is a high-level, interpreted programming language known for its simple syntax and immense popularity in fields like web development, data science, and artificial intelligence. 

Let's begin with variables. A variable is like a container where we can store data values. For example, we can write name equals John or age equals 20. In Python, we do not need to declare the type of a variable before we use it; Python is dynamically typed and determines it automatically at runtime. Next, let's explore data types. Python supports several built-in data types: integers for whole numbers, floats for decimals, strings for text enclosed in quotes, and booleans which can only be True or False. Booleans are extremely useful when dealing with conditional logic.

Moving on to conditional statements, we use if, elif, and else blocks to make decisions in our programs. For instance, if temperature is greater than 30, print it is a hot day, else print it is a beautiful day. Conditional statements allow us to execute different branches of code depending on whether a given condition evaluates to True or False.

Another core programming concept is loops. Loops allow us to repeat a block of code multiple times. In Python, we have while loops, which repeat as long as a condition is true, and for loops, which iterate over a sequence like a list or a range of numbers. For example, for i in range 5 will repeat five times, starting from zero and ending at four. Loops are essential for processing collections of data or performing repetitive calculations.

Now, let's discuss lists. A list is an ordered collection of items that can contain different data types. We can define a list using square brackets, like numbers equals 1, 2, 3, 4. Lists are mutable, meaning we can modify, add, or remove elements after the list has been created. We can access elements in a list by their index, which starts at zero. For example, numbers 0 will return the first element of the list.

Next, we have functions. A function is a reusable block of code that only runs when it is called. You can pass data, known as parameters, into a function, and a function can return data as a result. In Python, we define a function using the def keyword, followed by the function name and parentheses. Reusability is a key principle of writing clean, maintainable software.

Finally, let's touch upon Object-Oriented Programming, or OOP. OOP is a programming paradigm centered around objects rather than actions, and data rather than logic. In OOP, we define a class, which acts as a blueprint or template for creating objects. An object is an instance of a class. Classes can have properties, which are variables inside the class, and methods, which are functions defined inside the class. Through classes and objects, we can model real-world concepts in our code.

Thank you for joining today's session. Keep practicing these core programming concepts, and happy coding!`;

export const FALLBACK_ITEMS: TranscriptItem[] = [
  { text: "Welcome to this comprehensive programming tutorial.", start: 0, duration: 4 },
  { text: "Today, we are going to learn the fundamentals of computer science.", start: 4, duration: 5 },
  { text: "We will use Python, which is a high-level, interpreted language.", start: 9, duration: 5 },
  { text: "Python has a very simple syntax and is highly popular.", start: 14, duration: 4 },
  { text: "It is widely used in web development, data science, and AI.", start: 18, duration: 5 },
  { text: "Let's begin by discussing variables in programming.", start: 23, duration: 4 },
  { text: "A variable is like a container where we can store data values.", start: 27, duration: 5 },
  { text: "For example, we can write name equals John or age equals 20.", start: 32, duration: 6 },
  { text: "Python is dynamically typed and determines variable types automatically.", start: 38, duration: 5 },
  { text: "Python supports standard data types: integers, floats, strings, and booleans.", start: 43, duration: 6 },
  { text: "Booleans can only be True or False and are useful for logic.", start: 49, duration: 5 },
  { text: "Moving on to conditional statements: if, elif, and else blocks.", start: 54, duration: 6 },
  { text: "These allow our programs to make decisions and execute specific branches.", start: 60, duration: 6 },
  { text: "For example, checking the temperature to print whether it is hot or beautiful.", start: 66, duration: 6 },
  { text: "Next, we have loops, which let us repeat code multiple times.", start: 72, duration: 5 },
  { text: "While loops repeat as long as a boolean condition remains true.", start: 77, duration: 5 },
  { text: "For loops iterate over a sequence like a list or a range of numbers.", start: 82, duration: 6 },
  { text: "Loops are essential for processing collections of data easily.", start: 88, duration: 5 },
  { text: "Now, let's look at lists, which are ordered collections of items.", start: 93, duration: 5 },
  { text: "We define lists using square brackets: numbers equals 1, 2, 3, 4.", start: 98, duration: 6 },
  { text: "Lists are mutable, meaning we can modify or add elements later.", start: 104, duration: 5 },
  { text: "Elements are accessed using an index starting at zero.", start: 109, duration: 4 },
  { text: "Let's explore functions next: reusable blocks of code.", start: 113, duration: 5 },
  { text: "Functions only run when called and are defined using the def keyword.", start: 118, duration: 6 },
  { text: "You can pass parameters to them and get a return value as a result.", start: 124, duration: 6 },
  { text: "Reusability is a key principle of writing clean, maintainable software.", start: 130, duration: 5 },
  { text: "Finally, let's introduce Object-Oriented Programming, or OOP.", start: 135, duration: 5 },
  { text: "OOP centers around classes and objects to model real-world concepts.", start: 140, duration: 6 },
  { text: "A class acts as a blueprint or template for creating objects.", start: 146, duration: 5 },
  { text: "An object is an instance of a class, containing properties and methods.", start: 151, duration: 6 },
  { text: "Thank you for joining today's session. Happy coding!", start: 157, duration: 6 }
];
