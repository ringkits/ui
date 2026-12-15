import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation, useParams } from 'react-router';
import { SiteFrame } from './SiteFrame';
import { ActionLink } from './SiteLink';
import { scrollToHash, sitePath } from '../routes';

const Home = lazy(() => import('../Home').then((m) => ({ default: m.Home })));
const Docs = lazy(() => import('./Docs').then((m) => ({ default: m.Docs })));
const Workspace = lazy(() =>
  import('../templates/examples/WorkspaceExample').then((m) => ({ default: m.WorkspaceExample })),
);
const Templates = lazy(() =>
  import('../templates/TemplatesIndex').then((m) => ({ default: m.TemplatesIndex })),
);
const Dashboard = lazy(() =>
  import('../templates/dashboard/Dashboard').then((m) => ({ default: m.Dashboard })),
);
const Chat = lazy(() => import('../templates/chat/Chat').then((m) => ({ default: m.Chat })));
const Landing = lazy(() =>
  import('../templates/landing/Landing').then((m) => ({ default: m.Landing })),
);

const ComponentOverview = lazy(() => import('../templates/examples/ComponentOverview'));
const Operations = lazy(() =>
  import('../templates/examples/Operations').then((m) => ({ default: m.OperationsExample })),
);
const Analytics = lazy(() =>
  import('../templates/examples/Analytics').then((m) => ({ default: m.AnalyticsExample })),
);
const Projects = lazy(() =>
  import('../templates/examples/Projects').then((m) => ({ default: m.ProjectsExample })),
);

const Schedule = lazy(() =>
  import('../templates/examples/Schedule').then((m) => ({ default: m.Schedule })),
);

function RouteEffects() {
  const { pathname, search, hash } = useLocation();
  useEffect(() => {
    if (hash) scrollToHash(hash);
    else {
      document.querySelector('.docs-main')?.scrollTo(0, 0);
      const activeViewport = document.querySelector(
        '[data-site-scroll] > [data-overlay-viewport], #site-main > [data-slot="scroll-area"] > [data-slot="dashboard-body"]',
      );
      activeViewport?.scrollTo(0, 0);
      window.scrollTo(0, 0);
    }
  }, [pathname, search, hash]);
  return null;
}

function DashboardRoute() {
  const { page = 'inbox' } = useParams();
  if (!['inbox', 'customers', 'settings'].includes(page)) return <NotFound />;
  return <Dashboard page={page as 'inbox' | 'customers' | 'settings'} />;
}

function NotFound() {
  return (
    <SiteFrame section="docs" title="页面不存在 · Ring UI">
      <main id="site-main" className="site-container py-16">
        <h1 className="text-2xl font-semibold">页面不存在</h1>
        <p className="my-4 text-muted-foreground">检查地址，或从文档与组件目录继续。</p>
        <ActionLink href={sitePath('docs/introduction')}>打开文档</ActionLink>
      </main>
    </SiteFrame>
  );
}

export function SiteRouter() {
  return (
    <>
      <RouteEffects />
      <Suspense
        fallback={<div className="route-placeholder" aria-busy="true" aria-label="载入页面" />}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/docs/*" element={<Docs />} />
          <Route path="/templates" element={<Workspace />}>
            <Route index element={<Templates />} />
            <Route path="components" element={<ComponentOverview />} />
            <Route path="operations" element={<Operations />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="projects" element={<Projects />} />
            <Route path="schedule" element={<Schedule />} />
            <Route path="dashboard" element={<Templates />} />
            <Route path="dashboard/home" element={<Templates />} />
            <Route path="dashboard/:page" element={<DashboardRoute />} />
            <Route path="chat" element={<Chat />} />
            <Route path="landing" element={<Landing />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
}
