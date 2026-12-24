// Single-CPU scheduling simulator. Each dispatch produces one JSON interval.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

enum Policy { FCFS, SJF, PRIORITY, RR, PRR, SRTF };
static const char *names[] = {"fcfs","sjf","priority","rr","prr","srtf"};
typedef struct {
    int arrival, burst, priority, remaining, ticket, first, finish;
} Job;

static int number(char **p) {
    while (isspace((unsigned char)**p)) ++*p;
    if (!isdigit((unsigned char)**p)) return -1;
    int v=0;
    while (isdigit((unsigned char)**p)) {
        v=v*10+(*(*p)++-'0');
        if (v>100) return -1;
    }
    while (isspace((unsigned char)**p)) ++*p;
    return v;
}

static int read_jobs(Job *jobs) {
    char line[512];
    int n=0;
    while (fgets(line,sizeof line,stdin)) {
        if (!strchr(line,'\n') && !feof(stdin)) return -1;
        char *p=line;
        while (isspace((unsigned char)*p)) ++p;
        if (!*p) continue;
        if (n==16) return -1;
        int a=number(&p);
        if (a<0 || *p++!=',') return -1;
        int b=number(&p);
        if (b<1 || *p++!=',') return -1;
        int rank=number(&p);
        if (rank<1 || rank>9 || *p) return -1;
        // Initial tickets encode arrival and input order. Requeued jobs
        // receive a ticket after all arrivals through the current time.
        jobs[n]=(Job){a,b,rank,b,32*a+n,-1,0};
        n++;
    }
    return ferror(stdin) ? -1 : n;
}

static int key(Job j, enum Policy policy) {
    if (policy==SJF || policy==SRTF) return j.remaining;
    if (policy==PRIORITY || policy==PRR) return j.priority;
    return 0;
}

static void simulate(Job *jobs,int n,enum Policy policy,int quantum) {
    int now=0, done=0;
    printf("{\"trace\":[");
    while (done<n) {
        int pick=-1, next=10000;
        for (int i=0;i<n;i++) {
            Job j=jobs[i];
            if (!j.remaining) continue;
            if (j.arrival>now) {
                if (j.arrival<next) next=j.arrival;
                continue;
            }
            if (pick<0 || key(j,policy)<key(jobs[pick],policy) ||
                (key(j,policy)==key(jobs[pick],policy) && j.ticket<jobs[pick].ticket))
                pick=i;
        }
        int end=next;
        if (pick>=0) {
            Job *j=&jobs[pick];
            if (j->first<0) j->first=now;
            end=now+j->remaining;
            if ((policy==RR || policy==PRR) && end>now+quantum) end=now+quantum;
            if (policy==SRTF && end>next) end=next;
            j->remaining-=end-now;
            if (!j->remaining) { j->finish=end; done++; }
            else if (policy!=SRTF) j->ticket=32*end+16;
        }
        printf("%s[%d,%d,%d]",now?",":"",pick+1,now,end);
        now=end;
    }
    printf("],\"stats\":[");
    for (int i=0;i<n;i++) {
        Job j=jobs[i];
        int turn=j.finish-j.arrival;
        printf("%s[%d,%d,%d,%d]",i?",":"",j.finish,turn-j.burst,j.first-j.arrival,turn);
    }
    puts("]}");
}

int main(int argc,char **argv) {
    Job jobs[16];
    if (argc==3) {
        char *p=argv[2];
        int q=number(&p);
        for (int k=0;k<6;k++) {
            if (strcmp(argv[1],names[k]) || *p || q<1) continue;
            int n=read_jobs(jobs);
            if (n>0) { simulate(jobs,n,(enum Policy)k,q); return 0; }
        }
    }
    fputs("Usage: ./dispatch fcfs|sjf|priority|rr|prr|srtf QUANTUM < jobs.csv\n"
          "Use 1-16 rows of arrival (0-100),burst (1-100),priority (1-9). Quantum 1-100.\n",stderr);
    return 1;
}
