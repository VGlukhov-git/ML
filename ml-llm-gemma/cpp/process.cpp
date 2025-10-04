#include <iostream>
#include <sys/types.h>
#include <sys/ipc.h>
#include <sys/msg.h>
#include <unistd.h>
#include <cstring>
#include <sys/wait.h>

#define MSG_KEY 1234

struct Message
{
    long mtype;      // Message type (must be > 0)
    char mtext[100]; // Message text
};

void run_process(int id, int sleep_time, int messageQueueId)
{
    int counter = 0;
    Message msg;
    Message parentMsg;
    int value = 0;
    while (true)
    {
        msgrcv(messageQueueId, &msg, sizeof(msg.mtext), id + 1, IPC_NOWAIT | 0666);
        value = atoi(msg.mtext);

        std::cout << "Process " << id << " Message " << msg.mtext << std::endl;

        strcpy(parentMsg.mtext, "received");
        // msgsnd(messageQueueId, &parentMsg, sizeof(parentMsg.mtext), 0);

        usleep(sleep_time);
    }
}

int main()
{
    const int NUM_PROCESSES = 2; // Number of child processes to create
    int msgQueueId = msgget(MSG_KEY, IPC_CREAT | 0666);
    std::cout << "Message Queue ID: " << msgQueueId << std::endl;

    for (int i = 0; i < NUM_PROCESSES; i++)
    {
        pid_t pid = fork(); // Create a new process

        if (pid == 0)
        { 
            run_process(i, 1000000, msgQueueId);
        }
    }

    Message msg;
    Message childMessage;
    int count = 0;
    char buffer[200]; 

    while (true)
    {
        count++;
        sprintf(buffer, "%d", count);
        strcpy(msg.mtext, buffer);
        if (count % 10 == 0) {
            msg.mtype = 1;
            msgsnd(msgQueueId, &msg, sizeof(msg.mtext), 0);
        } else {
            msg.mtype = 2;
            msgsnd(msgQueueId, &msg, sizeof(msg.mtext), 0);
        }

        msgrcv(msgQueueId, &childMessage, sizeof(childMessage.mtext), 0, 0);
        std::cout << " Child message: " << childMessage.mtext << std::endl;

        usleep(100000);
    }

    return 0;
}
