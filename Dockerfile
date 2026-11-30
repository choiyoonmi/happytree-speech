FROM python:3.11-slim

# ffmpeg: 오디오 변환용 / libssl·libasound: Azure Speech SDK 필수 라이브러리
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg ca-certificates libssl-dev libasound2 \
    && rm -rf /var/lib/apt/lists/*

# ★메모리 초과 재시작(2026-11-30 네 번째): 스레드풀(최대 40)이 저마다 glibc 메모리 구역(arena)을 따로 잡아,
#   db.json(약 25MB로 펼쳐짐)을 읽고 버린 자리를 OS 에 돌려주지 않고 스레드 수만큼 쌓아 둔다.
#   구역을 2개로 묶으면 같은 일을 해도 RSS 가 훨씬 덜 불어난다(파이썬 다중 스레드 서버의 흔한 처방).
ENV MALLOC_ARENA_MAX=2

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .

# worker는 반드시 1개 유지 (파일 잠금이 프로세스 내에서만 동작).
# 동시 처리는 워커 내부 스레드풀이 담당하며 10~20명 동시 녹음에 충분합니다.
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "10000", \
     "--workers", "1", "--timeout-keep-alive", "65"]
