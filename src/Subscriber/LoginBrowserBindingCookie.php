<?php

declare(strict_types=1);

namespace Heptacom\AdminOpenAuth\Subscriber;

use Heptacom\AdminOpenAuth\Service\LoginBrowserBinding;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpKernel\KernelEvents;

final class LoginBrowserBindingCookie implements EventSubscriberInterface
{
    public function __construct(
        private readonly LoginBrowserBinding $loginBrowserBinding,
    ) {
    }

    public static function getSubscribedEvents(): array
    {
        return [
            KernelEvents::RESPONSE => 'setCookie',
        ];
    }

    public function setCookie(ResponseEvent $event): void
    {
        if (!$event->isMainRequest()) {
            return;
        }

        $cookie = $this->loginBrowserBinding->createCookie($event->getRequest());

        if ($cookie !== null) {
            $event->getResponse()->headers->setCookie($cookie);
        }
    }
}
