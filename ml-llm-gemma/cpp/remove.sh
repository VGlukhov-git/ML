#!/bin/bash

# Get the current user's UID

# List all message queues, filter by the current user's UID, and remove them
ipcs -q | awk -v owner="vglukhov" '$3 == uid { print $2 }' | while read queue_id; do
    echo $queue_id
    ipcrm -q "$queue_id"
    echo "Removed message queue with ID: $queue_id"
done