#!/bin/bash

# Claude Code OpenRouter Statusline
# Tracks your OpenRouter API costs in the statusline

# Get API key from environment variables
API_KEY="${ANTHROPIC_AUTH_TOKEN:-${ANTHROPIC_API_KEY:-}}"

if [[ -z "$API_KEY" ]]; then
    echo "OpenRouter: No API key"
    exit 0
fi

# OpenRouter API endpoint for usage stats
API_URL="https://openrouter.ai/api/v1/auth/key"

# Fetch usage data
response=$(curl -s -H "Authorization: Bearer $API_KEY" "$API_URL" 2>/dev/null)

if [[ -z "$response" ]]; then
    echo "OpenRouter: Error"
    exit 0
fi

# Parse JSON response to get usage limits
# Extract total_credits and usage
total_credits=$(echo "$response" | grep -o '"total_credits":[0-9.]*' | cut -d':' -f2)
usage=$(echo "$response" | grep -o '"usage":[0-9.]*' | cut -d':' -f2)

# Calculate remaining credits (assuming cost is subtracted from credits)
if [[ -n "$total_credits" ]] && [[ -n "$usage" ]]; then
    # Convert to dollars if needed (OpenRouter uses cents)
    if (( $(echo "$total_credits > 100" | bc -l) )); then
        remaining=$(echo "scale=2; $total_credits / 100" | bc)
        echo "OpenRouter: \$$remaining"
    else
        echo "OpenRouter: $total_credits¢"
    fi
else
    echo "OpenRouter: Active"
fi
