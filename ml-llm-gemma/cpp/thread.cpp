#include <iostream>
#include <thread>
#include <unistd.h>
#include <queue>
#include <mutex>
#include <condition_variable>

struct Message {
    int counter;
};

void run_process(int id, int sleep_time, Message &msg) {
    while (true) {
        std::cout << "Thread " << id << " Message Counter: " << msg.counter << std::endl;
        usleep(sleep_time);
    }
}

int main() {
    Message msg;
    msg.counter = 0;
    
    std::thread t(run_process, 1, 1000000, std::ref(msg));
    std::thread t1(run_process, 2, 1000000, std::ref(msg));

    int c = 0;

    // t.join();
    // t1.join();
    
    while (true) {
        std::cout << "Main " << c << std::endl;
        c++;
        msg.counter = c; 
        usleep(100000); 
    }
    std::cout << "Main Start" << c << std::endl;

    return 0;
}
