CFLAGS ?= -std=c11 -Wall -Wextra -Wpedantic -O2
dispatch: src/dispatch.c
	$(CC) $(CFLAGS) $< -o $@
test: dispatch
	node --test tests/*.test.js
clean:
	rm -f dispatch
.PHONY: test clean
