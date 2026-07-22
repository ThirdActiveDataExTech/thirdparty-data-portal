#!/usr/bin/env bash
set -euo pipefail

REGISTRY="registry.example.com/thirdparty/portal-mockup"
GIT_HASH=$(git rev-parse --short HEAD)
DATE_TAG=$(date +%Y%m%d)
IMAGE_TAG="${GIT_HASH}-${DATE_TAG}"
FULL_IMAGE="${REGISTRY}:${IMAGE_TAG}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

cd "${ROOT_DIR}"

echo "IMAGE_TAG=${IMAGE_TAG}"
# K8s 노드가 amd64/linux 이므로 Mac(arm64)에서도 amd64로 빌드·푸시
docker build --platform linux/amd64 -t "${FULL_IMAGE}" .

if ! docker push "${FULL_IMAGE}"; then
  echo ""
  echo "Push failed. Checklist:"
  echo "  1) docker login registry.example.com   (docker login 만 하면 Docker Hub 로그인됨)"
  echo "  2) registry.example.com/thirdparty 프로젝트 push 권한 확인"
  echo "  3) thirdparty/portal-mockup 저장소 존재 여부 (없으면 관리자에게 생성 요청)"
  exit 1
fi

echo ""
echo "Push complete: ${FULL_IMAGE}"
echo "서버 manifest image 태그에 ${IMAGE_TAG} 를 넣고 kubectl apply 하세요."
