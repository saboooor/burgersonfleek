import { $, component$, useOnDocument, useSignal } from '@qwik.dev/core';
import IconInBag from './svg/IconInBag';
import Citrus from 'lucide-icons-qwik/icons/Citrus';
import { Link } from '@qwik.dev/router';

export default component$(
  ({
    fixed,
    class: Class,
    col,
    types,
    pathname,
  }: {
    fixed?: boolean;
    class?: { [key: string]: boolean };
    col?: boolean;
    types: ('deal' | 'order')[];
    pathname?: string;
  }) => {
    const previousY = useSignal(0);
    const visible = useSignal(true);
    const onMenu = pathname?.includes('/menu');

    useOnDocument(
      'scroll',
      $(() => {
        if (!fixed || window.scrollY === previousY.value) return;
        const y = window.scrollY;
        visible.value =
          y <= 100 ||
          (y < previousY.value && y + 1000 < document.body.scrollHeight);
        previousY.value = y;
      })
    );

    return (
      <>
        {types.includes('order') && (
          <div
            inert={fixed && !visible.value}
            class={{
              'pointer-events-none fixed inset-x-0 bottom-0 z-20 flex-col items-center justify-center p-4 pb-18 motion-safe:transition-transform sm:pb-4 [@media(max-height:30rem)]:hidden!':
                fixed,
              'translate-y-full': fixed && !visible.value,
              'hidden sm:flex': col,
              flex: !col,
              ...Class,
            }}
          >
            <div
              class={{
                'lum-card lum-grad-bg-burger-800/40 text-lum-text! pointer-events-auto w-fit max-w-full items-center justify-between gap-2 p-2': true,
                'flex-row': !col,
                'font-futura backdrop-blur-md': true,
              }}
            >
              <p
                class={{
                  'mx-1 text-sm sm:mx-2 sm:text-xl': true,
                  'my-1': col,
                }}
              >
                Feeling HANGRY?
              </p>
              <a
                target="_blank"
                data-umami-event="order_online"
                href="https://order.toasttab.com/online/burgers-on-fleek-135-harwood-ave-n-unit-b212"
                class={{
                  'lum-btn lum-btn-p-2 rounded-lum-2 text-sm sm:text-lg': true,
                  'w-full justify-center': col,
                  'hover:text-lum-text! border-none': true,
                  'lum-grad-bg-burger-600 from-burger-600 to-burger-700 hover:from-burger-500 active:from-burger-500 bg-linear-to-b': true,
                }}
              >
                <IconInBag class="w-5 fill-current sm:mr-1 sm:w-auto" /> Order
                Online
              </a>
            </div>
          </div>
        )}
        {types.includes('deal') && (
          <div
            class={{
              'pointer-events-none sticky top-0 z-20 flex-col items-center justify-center px-4 pb-4 motion-safe:transition-transform [@media(max-height:30rem)]:relative':
                fixed,
              'pt-34 lg:pt-20': fixed && onMenu,
              'pt-20': fixed && !onMenu,
              '-translate-y-full': fixed && !visible.value,
              'hidden sm:flex': col,
              flex: !col,
              ...Class,
            }}
            inert={fixed && !visible.value}
          >
            <div
              class={{
                'lum-card lum-btn-p-2 text-lum-text! pointer-events-auto w-fit max-w-full items-center justify-between gap-2': true,
                'flex-row': !col,
                'font-futura backdrop-blur-md': true,
              }}
            >
              <Citrus size={20} />
              <p
                class={{
                  'mx-1 text-sm sm:mx-2 sm:text-xl': true,
                  'my-1': col,
                }}
              >
                <span class="font-bold">
                  Try out our new Yuzu Fizz!{' '}
                  <Link
                    href="/menu#drinks"
                    class="text-lum-accent whitespace-nowrap underline"
                  >
                    Order now
                  </Link>
                </span>
              </p>
            </div>
          </div>
        )}
      </>
    );
  }
);
