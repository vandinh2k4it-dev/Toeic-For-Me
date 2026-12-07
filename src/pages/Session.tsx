import { useMemo } from 'react';
import Runner from '../components/Runner';
import { buildSession } from '../queue';
import { getState } from '../store';

export default function Session() {
  const items = useMemo(() => buildSession(getState(), 30), []);
  return <div className="page narrow"><Runner items={items} title="phiên học hôm nay" emptyMsg="Hôm nay không còn mục nào đến hạn. Bạn hãy học thêm từ mới ở mục Từ vựng." /></div>;
}
