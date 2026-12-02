FROM python:3.12-alpine@sha256:c5ba3deef00c7758561a0f03c26f44f10589263d40e732b8748e0d1f38f6dd89
COPY watch.py /watch.py
USER 65534:65534
CMD ["python", "-I", "-B", "/watch.py"]
