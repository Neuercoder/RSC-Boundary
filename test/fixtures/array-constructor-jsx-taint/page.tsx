import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const stored = <span>{value}</span>;
  const Alias = Array;
  const Other = function (..._items: unknown[]) { return []; };
  return <>
    <Client
      direct={Array(<span>{value}</span>)}
      constructed={new Array(<span>{value}</span>)}
      parenthesized={(Array)(<span>{value}</span>)}
      newParenthesized={new (Array)(<span>{value}</span>)}
      later={new Array(<span>public</span>, <span>{value}</span>)}
      nested={Array({ slot: [<span>{value}</span>] })}
      spread={new Array(...[<span>{value}</span>])}
      nestedCall={Array(["public"].map(() => <span>{value}</span>))}
      mapper={Array.from(["public"], () => new Array(<span>{value}</span>))}
      attribute={<div title={new Array(<span>{value}</span>)} />}
      recursive={Array(new Array(<span>{value}</span>))}
      multiple={new Array(<span>{value}</span>, <span>{process.env.PRIVATE_OTHER}</span>)}
      scalar={new Array(value)}
      scalarCall={Array(value)}
      publicValue={new Array(<span>public</span>)}
      publicCall={Array(<span>public</span>)}
      empty={new Array()}
      emptyCall={Array()}
      length={new Array(3)}
      lengthCall={Array(3)}
      callback={new Array(() => <span>{value}</span>)}
      functionValue={Array(function () { return <span>{value}</span>; })}
      discarded={new Array((<span>{value}</span>, <span>public</span>))}
      stored={Array(stored)}
      alias={Alias(<span>{value}</span>)}
      newAlias={new Alias(<span>{value}</span>)}
      other={Other(<span>{value}</span>)}
      newOther={new Other(<span>{value}</span>)}
      qualified={new globalThis.Array(<span>{value}</span>)}
    />
    <Client {...{ slots: new Array(<span>{value}</span>) }} />
    <Client>{Array(<span>{value}</span>)}</Client>
  </>;
}
