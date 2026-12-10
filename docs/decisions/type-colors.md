# 종류 색

## Decisions

- 종류마다 서로 다른 색 계열(hue) 하나를 고정해서 씁니다. 트리맵 칸, 종류 버튼, 메모 배지처럼 종류를 나타내는 모든 곳은 같은 종류에 같은 색을 씁니다.
- 색은 프로젝트의 차트 토큰 `--chart-1`–`--chart-5`를 종류 구분용 색으로 직접 지정하고, 종류가 10개까지 늘 수 있으므로 같은 방식의 추가 토큰 다섯 개를 더해 모두 열 가지 색을 둡니다. 종류 하나에 색 하나만 쓰고, 이미 쓰고 있는 색은 다른 종류가 고를 수 없습니다.
- 앱의 주요 버튼, 선택 상태, 잔디는 지금처럼 테마의 `primary`(초록)를 씁니다. 종류 색은 종류를 나타낼 때만 씁니다.
- 승인된 색 값은 [docs/specs/memo-core-loop/prototype.html](../specs/memo-core-loop/prototype.html)의 `--chart-1`–`--chart-5`, `--type-6`–`--type-10`이 기준입니다.

## Boundaries

- 잔디처럼 하나의 양(개수)을 진하기로 보여 주는 표면에는 적용하지 않습니다. 그런 표면은 `primary` 진하기를 씁니다.
- 프리셋의 다른 값(테마, 글꼴, radius, 아이콘)을 바꾸는 결정이 아닙니다.

## Why

shadcn 프리셋의 `chartColor` 옵션은 모두 한 가지 색 계열의 진하기 다섯 단계입니다. 회색(`neutral`)이나 테마와 같은 `green`으로 칠하면, 종류 여섯 개 이상이 진하기로만 갈려서 어두운 칸끼리 구별되지 않았습니다. 트리맵과 배지는 "어떤 종류가 커졌나"를 색으로 바로 알아보는 것이 핵심이라, 사용자가 세 조합을 비교한 뒤 종류별 다른 색을 골랐습니다.

## Reconsider when

- shadcn 프리셋이 서로 다른 색 계열로 된 범주형 차트 색 옵션을 제공할 때
- 종류를 11개 이상 허용해야 할 때

## Still-rejected alternatives

- 프리셋 `chartColor: neutral`(회색 5단계) — 어두운 칸끼리 구별되지 않습니다.
- 프리셋 `chartColor: green`(초록 5단계) — 테마와 어울리지만 진하기로만 갈려서 같은 문제가 남습니다.

## Evidence worth preserving

- `npx shadcn@latest apply`나 `init --preset`을 다시 실행하면 `app/globals.css`의 차트 토큰이 프리셋 값으로 돌아갈 수 있습니다. 프리셋을 다시 적용한 뒤에는 종류 색 토큰이 그대로인지 확인해야 합니다.
