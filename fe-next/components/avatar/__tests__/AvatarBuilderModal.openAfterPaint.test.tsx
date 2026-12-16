import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import AvatarBuilderModal from '../AvatarBuilderModal';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'en', dir: 'ltr' }),
}));
vi.mock('../AvatarRenderer', () => ({ __esModule: true, default: () => null }));
vi.mock('../LobbyAvatarRewardButton', () => ({ LobbyAvatarRewardButton: () => null }));

const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
const editor = () => document.querySelector('[role="dialog"]');

describe('AvatarBuilderModal opens after the tap has painted', () => {
  let root: Root;
  let host: HTMLDivElement;
  const actEnv = env.IS_REACT_ACT_ENVIRONMENT;

  // act() would flush the deferred render together with the tap's own render.
  beforeEach(() => {
    env.IS_REACT_ACT_ENVIRONMENT = false;
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
  });
  afterEach(() => {
    flushSync(() => root.unmount());
    host.remove();
    env.IS_REACT_ACT_ENVIRONMENT = actEnv;
  });

  const draw = (isOpen: boolean) =>
    flushSync(() => root.render(<AvatarBuilderModal isOpen={isOpen} onClose={() => {}} onSave={() => {}} premium={null} />));

  it('keeps the editor out of the render the tap triggers, then shows it', async () => {
    draw(false);
    draw(true);
    expect(editor()).toBeNull();
    await vi.waitFor(() => expect(editor()).not.toBeNull());
  });

  it('does the same when a caller mounts it already open', async () => {
    draw(true);
    expect(editor()).toBeNull();
    await vi.waitFor(() => expect(editor()).not.toBeNull());
  });

  it('closes in the same render', async () => {
    draw(true);
    await vi.waitFor(() => expect(editor()).not.toBeNull());
    draw(false);
    expect(editor()).toBeNull();
  });
});
