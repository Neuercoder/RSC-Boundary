import Client from "./Client";

export default async function Page() {
  const value = process.env.PRIVATE_VALUE;
  const stored = <span>{value}</span>;
  const method = "resolve";
  const custom = { resolve: (input: unknown) => input };
  return <>
    <Client
      direct={Promise.resolve(<span>{value}</span>)}
      awaited={await Promise.resolve(<span>{value}</span>)}
      bracket={await Promise["resolve"](<span>{value}</span>)}
      parenthesized={await ((Promise)["resolve"])((<span>{value}</span>))}
      nested={await Promise.resolve([{ child: <span>{value}</span> }])}
      literalSpread={await Promise.resolve([...[<span>{value}</span>]])}
      attribute={await Promise.resolve(<span title={value} />)}
      multiple={await Promise.resolve([<span>{value}</span>, <i>{value}</i>])}
      combinator={await Promise.all([Promise.resolve(<span>{value}</span>)])}
      resolvedCombinator={await Promise.resolve(Promise.all([<span>{value}</span>]))}
      recursive={await Promise.resolve(Promise.resolve(<span>{value}</span>))}
      publicValue={await Promise.resolve(<span>public</span>)}
      callback={await Promise.resolve(() => <span>{value}</span>)}
      stored={await Promise.resolve(stored)}
      dynamic={await Promise[method](<span>{value}</span>)}
      custom={await custom.resolve(<span>{value}</span>)}
      ignored={await Promise.resolve("public", <span>{value}</span>)}
      spread={await Promise.resolve(...[<span>{value}</span>])}
      missing={await Promise.resolve()}
      rejected={await Promise.reject(<span>{value}</span>)}
    />
    <Client {...await Promise.resolve({ child: <span>{value}</span> })} />
    <Client>{await Promise.resolve(<span>{value}</span>)}</Client>
  </>;
}
