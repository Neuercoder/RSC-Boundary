import "server-only";
import Client from "./Client";

const value = process.env.PRIVATE_VALUE;
const show = true;
const fallback = null;

export default function Page() {
  return <>
    <Client trueBranch={show ? <span>{value}</span> : <span>public</span>} />
    <Client falseBranch={show ? <span>public</span> : <span title={value} />} />
    <Client and={show && <>{value}</>} />
    <Client or={fallback || <span {...{ title: value }} />} />
    <Client nullish={fallback ?? <span>{value}</span>} />
    <Client nested={show ? <div>{fallback || <>{value}</>}</div> : null} />
    <Client guard={value ? <span>yes</span> : <span>no</span>} />
    <Client logicalGuard={value && <span>public</span>} />
    <Client>{show ? <span>{value}</span> : null}</Client>
    <Client>{show && <span title={value} />}</Client>
    <Client clean={show ? <span>public</span> : <span title="public" />} />
    <Client cleanLogical={(show && <span>public</span>) || <span>fallback</span>} />
    <Client discarded={show ? <span>{(value, "public")}</span> : null} />
    <Client ignored={show && <span>{void value}</span>} />
    <Client discardedJsx={(<span>{value}</span>, <span>public</span>)} />
    <Client discardedGuard={<span title={value} /> && "public"} />
    <Client discardedCondition={<span title={value} /> ? "yes" : "no"} />
    <Client ignoredJsx={void (show && <span>{value}</span>)} />
  </>;
}
