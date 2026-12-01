import "server-only";
import Client from "./Client";

const value = process.env.PRIVATE_VALUE;
const show = true;

export default async function Page() {
  return <>
    <Client asserted={<span>{value}</span> as unknown} />
    <Client satisfied={<span title={value} /> satisfies unknown} />
    <Client nonNull={(<>{value}</>)!} />
    <Client awaited={await <span>{value}</span>} />
    <Client comma={("public", <span>{value}</span>)} />
    <Client nested={(await (("public", <span>{value}</span>) as unknown))!} />
    <Client conditional={show ? (<span>{value}</span> as unknown) : null} />
    <Client attribute={<span title={(<>{value}</>) as unknown} />} />
    <Client spread={<span {...((<>{value}</>) as unknown)} />} />
    <Client>{(<span>{value}</span>) as unknown}</Client>
    <Client>{("public", <span title={value} />)}</Client>
    <Client clean={(<span>public</span> satisfies unknown)!} />
    <Client cleanAwait={await <span>public</span>} />
    <Client discarded={(<span>{value}</span>, <span>public</span>)} />
    <Client discardedScalar={(value, <span>public</span>)} />
    <Client ignored={void (<span>{value}</span> as unknown)} />
    <Client guard={(<span title={value} /> as unknown) && "public"} />
    <Client condition={(<span title={value} /> as unknown) ? "yes" : "no"} />
    <Client nestedDiscarded={await ((<span>{value}</span>, <span>public</span>) as unknown)} />
  </>;
}
