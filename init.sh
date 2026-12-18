#!/bin/sh
set -eu
umask 077
set -C
{
  for name in ROOT_PASSWORD ANALYTICS_PASSWORD; do
    secret=$(od -An -N32 -tx1 /dev/urandom | tr -d '[:space:]')
    [ "${#secret}" -eq 64 ]
    printf '%s=%s\n' "$name" "$secret"
  done
} > .env
