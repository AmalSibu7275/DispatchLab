# DispatchLab

Compare six scheduling policies on one CPU. Inspect each dispatch, see who is waiting, and export per-process timing metrics. The browser app and C command-line simulator work offline and use the same scheduling rules.

## Try the browser app

Open `index.html` in a modern browser. Keep the JavaScript and CSS files beside it. No build, server or account is required.

Select **Late short job** and choose **Shortest remaining time**. At time 5, P2 interrupts P1 because P2 needs only two units. At time 6, P3 arrives with one unit, tying P2. The earlier arrival wins. Switch to **Shortest job first** to see what happens when P1 keeps the CPU until it finishes.

Each timeline block is a decision interval. Short blocks have a minimum display width. Use the tick labels for exact times. The waiting list shows membership by process ID at the start of a slice, not dispatch order. CSV export includes all six policies from the last run.

## Run the C simulator

Use a C11 compiler and Make. On macOS the Xcode Command Line Tools provide both.

```sh
make
./dispatch rr 3 < examples/jobs.csv
```

Each nonblank line has three comma-separated integers without a header. They represent arrival (0–100), burst (1–100), and priority (1–9). Enter 1–16 processes. P1 is the first row. The second command argument is a quantum of 1–100 and is ignored outside round-robin modes.

| Key | Scheduling rule |
| --- | --- |
| fcfs | Earliest arrival runs to completion |
| sjf | Shortest available burst runs to completion |
| priority | Lowest priority number runs to completion |
| rr | Rotate through ready jobs with a fixed quantum |
| prr | At each slice boundary select the lowest priority number, rotating among equals |
| srtf | Reevaluate remaining time on arrival or completion |

Ties follow arrival then input order. Round-robin modes admit arrivals at a boundary before requeuing the interrupted job. A higher priority arrival in PRR waits until the current slice ends. Each process has one CPU burst and there is no I/O or switching cost.

### Read the JSON

`trace` entries are [process ID, start, exclusive end]. ID 0 means idle. Each `stats` row in input order gives [finish, wait, response, turnaround].

```sh
printf '0,5,2\n3,1,1\n' | ./dispatch rr 3
```

```json
{"trace":[[1,0,3],[2,3,4],[1,4,6]],"stats":[[6,1,0,6],[4,0,0,1]]}
```

P2 starts immediately at time 3. P1 finishes at time 6 after one unit of waiting. Turnaround is finish minus arrival. Subtract the burst from turnaround for waiting time. Response measures time from arrival to first dispatch.

## Develop and contribute

Run `make test` with Node.js 22 and a C toolchain. No npm packages are required. The tests compare the C ticket implementation in `src/dispatch.c` with the JavaScript ready queue in `engine.js` across 306 deterministic cases. They also check worked examples, input errors and DOM control logic. For layout changes open the page at desktop and mobile widths and check clicking, keyboard navigation and CSV download.

For bug reports include a small input, policy, quantum, expected trace and actual trace. For scheduling changes update both engines and add a regression test. Run `make clean` to remove the executable.

## Hosting

Publish the repository root as a static site with GitHub Pages. The web interface runs JavaScript locally. The command-line simulator is built separately.

## License

MIT. See LICENSE.
