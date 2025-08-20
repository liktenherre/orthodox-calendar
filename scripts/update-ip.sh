#!/bin/bash

# Get the local IP address
# This works on macOS (darwin)
local_ip=$(ipconfig getifaddr en0)

# If the above command fails, try an alternative approach
if [ -z "$local_ip" ]; then
  local_ip=$(ifconfig | grep -Eo 'inet (addr:)?([0-9]*\.){3}[0-9]*' | grep -Eo '([0-9]*\.){3}[0-9]*' | grep -v '127.0.0.1' | head -n 1)
fi

# Check if we got an IP
if [ -z "$local_ip" ]; then
  echo "Could not determine local IP address"
  exit 1
fi

# Update the .env file
# This uses sed to replace the line containing EXPO_PUBLIC_API_URL
sed -i '' "s|EXPO_PUBLIC_API_URL=.*|EXPO_PUBLIC_API_URL=http://$local_ip:8081|" .env

echo "Updated EXPO_PUBLIC_API_URL to http://$local_ip:8081 in .env"