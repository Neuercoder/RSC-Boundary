import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const flag = Math.random() > 0.5;
  return <>
    <Client
      direct={[<span>{value}</span>]}
      nested={[[<span>{value}</span>]]}
      spread={[...[<span>{value}</span>]]}
      wrapped={([<span>{value}</span>] as unknown[])}
      conditional={flag ? [<span>{value}</span>] : []}
      logical={flag && [<span>{value}</span>]}
      attribute={<section title={[<span>{value}</span>]} />}
      sparse={[, <span>{value}</span>]}
      multiple={[<span>{value}</span>, <b>{value}</b>]}
      mixed={["public", value]}
      clean={[<span>public</span>]}
      empty={[]}
      discarded={([<span>{value}</span>], [<b>public</b>])}
      ignored={void [<span>{value}</span>]}
      guard={[<span>{value}</span>] && <b>public</b>}
      condition={[<span>{value}</span>] ? <b>public</b> : null}
      nestedDiscarded={[(<span>{value}</span>, <b>public</b>)]}
    />
    <Client>{[<span>{value}</span>]}</Client>
    <Client><section>{[...[<span>{value}</span>]]}</section></Client>
  </>;
}
