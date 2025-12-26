import React, { useState, useEffect } from "react";
import { render, Text, Box, useInput, useStdout, useApp } from "ink";
import { options } from "../select/constants";

const generateLogLine = (index: number, value: number) => {
  const timestamp = new Date().toLocaleTimeString();
  const actions = ["PROCESSING", "COMPLETED", "UPDATING", "SYNCING", "VALIDATING", "EXECUTING"];
  const action = actions[Math.floor(Math.random() * actions.length)];
  return `[${timestamp}] Worker-${index} ${action}: Batch=${value} Throughput=${(
    Math.random() * 1000
  ).toFixed(0)}req/s Memory=${(Math.random() * 512).toFixed(1)}MB CPU=${(
    Math.random() * 100
  ).toFixed(1)}%`;
};

export function IncrementalRendering() {
  const { exit } = useApp();
  const { stdout } = useStdout();
  const terminalHeight = stdout.rows || 24;
  const terminalWidth = stdout.columns || 80;

  // Calculate available space for dynamic content
  // Header box: ~9 lines (border + content)
  // Logs box: variable (border + title + log lines)
  // Services box: variable (border + title + services)
  // Footer box: ~3 lines
  // Margins: ~3 lines
  // Total fixed: ~15 lines, so available = terminalHeight - 15
  const availableLines = Math.max(terminalHeight - 23, 10);

  // Split available space: ~30% for logs, ~70% for services
  // const logLineCount = Math.max(Math.floor(availableLines * 0.3), 3);
  const serviceCount = Math.min(Math.max(Math.floor(availableLines * 0.7), 5), options.length);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [timestamp, setTimestamp] = useState(new Date().toLocaleTimeString());
  const [counter, setCounter] = useState(0);
  const [fps, setFps] = useState(0);
  const [progress1, setProgress1] = useState(0);
  const [progress2, setProgress2] = useState(0);
  const [progress3, setProgress3] = useState(0);
  const [randomValue, setRandomValue] = useState(0);
  // const [logLines, setLogLines] = useState(
  //   Array.from({ length: logLineCount }, (_, i) => generateLogLine(i, 0))
  // );

  // Update timestamp and counter every second to show live updates
  useEffect(() => {
    const timer = setInterval(() => {
      setTimestamp(new Date().toLocaleTimeString());
      setCounter((previous) => previous + 1);
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, []);

  // Rapid updates to degrade performance - updates every 16ms (~60fps)
  useEffect(() => {
    let frameCount = 0;
    let lastTime = Date.now();

    const timer = setInterval(() => {
      setProgress1((previous) => (previous + 1) % 101);
      setProgress2((previous) => (previous + 2) % 101);
      setProgress3((previous) => (previous + 3) % 101);
      setRandomValue(Math.floor(Math.random() * 1000));

      // Update only 1-2 log lines each frame (simulating real log updates)
      // setLogLines((previous) => {
      //   const newLines = [...previous];
      //   const updateIndex = Math.floor(Math.random() * newLines.length);
      //   newLines[updateIndex] = generateLogLine(updateIndex, Math.floor(Math.random() * 1000));
      //   return newLines;
      // });

      // Calculate FPS
      frameCount++;
      const now = Date.now();
      if (now - lastTime >= 1000) {
        setFps(frameCount);
        frameCount = 0;
        lastTime = now;
      }
    }, 16); // ~60 updates per second

    return () => {
      clearInterval(timer);
    };
  }, []);

  useInput((input, key) => {
    if (key.upArrow) {
      setSelectedIndex((previousIndex) =>
        previousIndex === 0 ? serviceCount - 1 : previousIndex - 1
      );
    }

    if (key.downArrow) {
      setSelectedIndex((previousIndex) =>
        previousIndex === serviceCount - 1 ? 0 : previousIndex + 1
      );
    }

    if (input === "q") {
      exit();
    }
  });

  const progressBar = (value: number) => {
    const filled = Math.floor(value / 5);
    const empty = 20 - filled;
    return "█".repeat(filled) + "░".repeat(empty);
  };

  return (
    <Box flexDirection="column" height="100%">
      <Box flexDirection="row">
        {/* PROGRESS BARS AND TEXT */}
        <Box borderStyle="round" borderColor="cyan" paddingX={2}>
          <Box flexDirection="column">
            <Text bold color="cyan">
              Incremental Rendering Demo - incrementalRendering={String(true)}
            </Text>
            <Text dimColor>Use ↑/↓ arrows to navigate • Press q to quit • FPS: {fps}</Text>
            <Text>
              Time: <Text color="green">{timestamp}</Text> • Updates:{" "}
              <Text color="yellow">{counter}</Text> • Random:{" "}
              <Text color="cyan">{randomValue}</Text>
            </Text>
            <Text>
              Progress 1: <Text color="green">{progressBar(progress1)}</Text> {progress1}%
            </Text>
            <Text>
              Progress 2: <Text color="yellow">{progressBar(progress2)}</Text> {progress2}%
            </Text>
            <Text>
              Progress 3: <Text color="red">{progressBar(progress3)}</Text> {progress3}%
            </Text>
          </Box>
        </Box>
        {/* SELECT MENU */}
        <Box borderStyle="round" borderColor="magenta" paddingX={2}>
          <Box flexDirection="column">
            <Text bold color="magenta">
              System Services Monitor ({serviceCount} of {options.length} services):
            </Text>
            {options.slice(0, serviceCount).map((row, index) => {
              const isSelected = index === selectedIndex;
              return (
                <Text key={row} color={isSelected ? "blue" : "white"}>
                  {isSelected ? "> " : "  "}
                  {row}
                </Text>
              );
            })}
          </Box>
        </Box>
      </Box>
      {/* OUTPUT */}
      <Box borderStyle="round" borderColor="magenta" paddingX={2} marginTop={1}>
        <Text>
          Selected:{" "}
          <Text bold color="magenta">
            {options.slice(0, serviceCount)[selectedIndex]}
          </Text>
        </Text>
      </Box>
    </Box>
  );
}
