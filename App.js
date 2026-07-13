import React, { useState, useCallback, useEffect } from "react";
import { GiftedChat } from "react-native-gifted-chat";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";

const CHATBOT_USER_OBJ = {
  _id: 2,
  name: "Euler Bot",
  avatar:
    "https://upload.wikimedia.org/wikipedia/commons/f/f9/Leonhard_Euler_-_Jakob_Emanuel_Handmann_%28Kunstmuseum_Basel%29.jpg",
};

const trivia = [
  { question: "Who invented f(x) notation?", answer: "Euler" },
  {
    question: "How many languages am I fluent in [enter a number]?",
    answer: "8",
  },
  {
    question: "What is e^iπ+1 equal to? [The Most Beautiful Equation]",
    answer: "0",
  },
];

const MATH_ROUNDS = 3;

const mathProblem = () => {
  const first = Math.floor(Math.random() * 24) + 5;
  const second = Math.floor(Math.random() * 24) + 5;
  return {
    question: `${first} x ${second}`,
    answer: String(first * second),
  };
};

export default function App() {
  const [messages, setMessages] = useState([]);
  const [quizState, setQuizState] = useState({
    mode: "idle",
    index: 0,
    score: 0,
    mathRound: 0,
    currentMath: null,
  });
  // const [score, setScore] = useState(0);

  // const handleScore = (tempScore) => {
  //   setScore(tempScore + 1);
  // };

  useEffect(() => {
    if (messages.length < 1) {
      // Add a "starting message" when chat UI first loads
      addBotMessage(
        "Hi, I'm Euler, the goated Swiss polymath. Let's play some math trivia! Say 'Yes' when you're ready.",
      );
    }
  }, []);

  const addNewMessage = (newMessages) => {
    setMessages((previousMessages) => {
      // console.log("PREVIOUS MESSAGES:", previousMessages);
      // console.log("NEW MESSAGE:", newMessages);
      return GiftedChat.append(previousMessages, newMessages);
    });
  };

  const addBotMessage = (text) => {
    addNewMessage([
      {
        _id: Math.round(Math.random() * 1000000),
        text: text,
        createdAt: new Date(),
        user: CHATBOT_USER_OBJ,
      },
    ]);
  };

  const askQuestion = (index) => {
    addBotMessage(`Question ${index + 1}: ${trivia[index].question}`);
  };

  const askMath = (round, problem) => {
    addBotMessage(
      `Random Math Question #${round + 1}: What is ${problem.question}?`,
    );
  };

  const gameReset = () => {
    return setQuizState({
      mode: "idle",
      index: 0,
      score: 0,
      mathRound: 0,
      currentMath: null,
    });
  };

  const respondToUser = (userMessages) => {
    // if (userMessages[0].text === "Yes") {
    //   addBotMessage("I am da goat!");
    // } else {
    //   addBotMessage("Please say 'Yes'!");
    // }
    const message = userMessages[0].text;

    if (message === "restart" || message === "Restart") {
      gameReset();
      addBotMessage("Game Reset! Say 'Yes' when you're ready to plat again.");
      return;
    }

    setQuizState((previous) => {
      if (previous.mode === "idle") {
        if (message === "Yes") {
          console.log("HELPPPPPPPPP!");
          askQuestion(0);
          return { ...previous, mode: "trivia", index: 0, score: 0 };
        } else {
          addBotMessage("Please say 'Yes'!");
          return previous;
        }
      }

      // trivia mode
      if (previous.mode === "trivia") {
        const currentTrivia = trivia[previous.index];
        const correct = message === currentTrivia.answer;
        const currentScore = previous.score;

        if (correct) {
          addBotMessage(
            `Good. You're getting there. Your score is now ${currentScore + 1}!`,
          );
          // handleScore(score);
          // console.log(score + 1);
        } else {
          addBotMessage(
            `Nah bro. Get good. The right answer was ${currentTrivia.answer}.`,
          );
        }
        const newScore = previous.score + (correct ? 1 : 0);

        if (previous.index + 1 < trivia.length) {
          setTimeout(() => askQuestion(previous.index + 1));
          return { ...previous, index: previous.index + 1, score: newScore };
        } else {
          // random math question mode
          setTimeout(() => {
            addBotMessage(`Let's do some math!`);
            const mathQuestion = mathProblem(0);
            askMath(0, mathQuestion);
            setQuizState((prev) => ({ ...prev, currentMath: mathQuestion }));
          });
          // gameReset();
          return { ...previous, mode: "math", score: newScore, mathRound: 0 };
          // setScore(0);
          // setQuizState({ start: false, index: 0 });
          // return { start: false, index: 0 };
        }
      }
      if (previous.mode === "math") {
        const correctAns =
          previous.currentMath &&
          message.trim() === previous.currentMath.answer;
        const newScore = previous.score + (correctAns ? 1 : 0);

        if (correctAns) {
          addBotMessage(
            `Good. You're getting there. Your score is now ${newScore}!`,
          );
          // handleScore(score);
          // console.log(score + 1);
        } else {
          addBotMessage(
            `Nah bro. Get good. The right answer was ${previous.currentMath?.answer}.`,
          );
        }

        if (previous.mathRound + 1 < MATH_ROUNDS) {
          setTimeout(() => {
            const nextProblem = mathProblem();
            askMath(previous.mathRound + 1, nextProblem);
            setQuizState((prev) => ({ ...prev, currentMath: nextProblem }));
          });
          return {
            ...previous,
            score: newScore,
            mathRound: previous.mathRound + 1,
            currentMath: previous.currentMath,
          };
        } else {
          setTimeout(() => {
            addBotMessage(
              `Game over! Final score: ${newScore}. Say 'Yes' to play again!`,
            );
          });
          return {
            mode: "idle",
            index: 0,
            score: 0,
            mathRound: 0,
            currentMath: null,
          };
        }
      }
      console.log("Recent user msg:", userMessages[0].text);
      return previous;
    });
  };

  const onSend = useCallback((messages = []) => {
    addNewMessage(messages);
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <GiftedChat
          messages={messages}
          onSend={(messages) => {
            onSend(messages);
            // Wait a sec before responding
            setTimeout(() => respondToUser(messages), 1000);
          }}
          user={{
            _id: 1,
            name: "Chilla",
          }}
          renderUsernameOnMessage={true}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// Workaround to hide an unnessary warning about defaultProps
const error = console.error;
console.error = (...args) => {
  if (/defaultProps/.test(args[0])) return;
  error(...args);
};
