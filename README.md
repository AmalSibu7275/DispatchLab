# DispatchLab

An open-source, interactive CPU scheduling simulator for computer science students, educators, and developers.

[![Live Demo](https://img.shields.io/badge/Live-Demo-success)](https://amalsibu7275.github.io/DispatchLab/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![C](https://img.shields.io/badge/C-C11-00599C?logo=c)](src/dispatch.c)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](engine.js)
[![Tests](https://github.com/AmalSibu7275/DispatchLab/actions/workflows/check.yml/badge.svg)](https://github.com/AmalSibu7275/DispatchLab/actions)

## Live Demo

https://amalsibu7275.github.io/DispatchLab/

No installation or account required.

## Overview

DispatchLab helps users understand operating system scheduling algorithms through interactive simulation, step-by-step execution, and performance comparison.

The project includes a browser-based visualizer and an independent C command-line simulator that follow the same scheduling rules.

## Features

- Six CPU scheduling algorithms
- Interactive Gantt chart
- Step-by-step execution
- Custom process workloads
- Configurable time quantum
- Waiting, response, and turnaround time analysis
- Algorithm performance comparison
- CSV export
- Built-in example scenarios
- Offline browser support
- Automated testing with GitHub Actions

## Supported Algorithms

| Algorithm | Abbreviation | Scheduling Type |
|---|---|---|
| First Come First Served | FCFS | Non-preemptive |
| Shortest Job First | SJF | Non-preemptive |
| Shortest Remaining Time First | SRTF | Preemptive |
| Priority Scheduling | Priority | Non-preemptive |
| Round Robin | RR | Preemptive |
| Priority Round Robin | PRR | Preemptive at quantum boundaries |

## Technology Stack

- **C11** – Command-line simulation engine
- **JavaScript** – Browser simulation engine
- **HTML5 and CSS3** – User interface
- **Node.js** – Automated testing
- **GitHub Actions** – Continuous integration
- **GitHub Pages** – Website hosting

## Getting Started

### Browser Version

Visit the live demo or clone the repository:

```bash
git clone https://github.com/AmalSibu7275/DispatchLab.git
cd DispatchLab
```

Open `index.html` in your browser.

Enter processes using the following format:

```text
Arrival Time, Burst Time, Priority
```

Example:

```text
0,8,2
1,4,1
2,2,3
4,5,1
7,3,2
```

Select a scheduling algorithm and run the simulation.

### Command-Line Version

Requirements:

- C11 compiler
- Make

```bash
make
./dispatch rr 3 < examples/jobs.csv
```

Available algorithms:

- `fcfs`
- `sjf`
- `srtf`
- `priority`
- `rr`
- `prr`

The simulator returns execution intervals and process statistics in JSON format.

## Performance Metrics

| Metric | Formula |
|---|---|
| Turnaround Time | Completion Time − Arrival Time |
| Waiting Time | Turnaround Time − Burst Time |
| Response Time | First Execution Time − Arrival Time |

## Project Structure

```text
DispatchLab/
├── .github/
│   └── workflows/
│       └── check.yml
├── examples/
│   └── jobs.csv
├── src/
│   └── dispatch.c
├── tests/
│   ├── controls.test.js
│   └── engine.test.js
├── app.js
├── engine.js
├── index.html
├── style.css
├── Makefile
├── LICENSE
└── README.md
```

## Testing

DispatchLab includes 11 automated tests, covering 306 deterministic comparisons between the C and JavaScript simulation engines, along with input validation, scheduling edge cases, and UI control logic.

Run the test suite using Node.js 22 and a C toolchain:

```bash
make test
```

GitHub Actions runs the test suite on pushes and pull requests.

## Simulation Assumptions

- Single CPU with one CPU burst per process.
- No context-switch overhead or I/O.
- A smaller priority number indicates higher priority.
- New arrivals at a Round Robin slice boundary enter the queue before the interrupted process.
- Priority Round Robin evaluates priority at slice boundaries.
- Timeline tick labels provide exact execution times.

## Roadmap

- [x] CPU scheduling algorithms
- [x] Interactive execution timeline
- [x] Algorithm performance comparison
- [x] CSV export
- [ ] Page replacement algorithms
- [ ] Memory management and address translation
- [ ] Deadlock detection and Banker's algorithm
- [ ] Disk scheduling algorithms
- [ ] Interactive practice problems

## Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Run the automated tests.
5. Submit a pull request.

For bug reports, include the workload, algorithm, expected behavior, and actual result.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Author

**Amal Sibu Thottam**

Computer Science Student | York University

[GitHub Profile](https://github.com/AmalSibu7275)

---

If you find DispatchLab useful, consider giving the repository a star!
